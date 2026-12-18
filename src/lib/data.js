import { supabase, hasSupabase } from './supabase';

export const WA = '94771889439';
export const PHONE = '+94 77 188 9439';
export const CATEGORIES = [
  { name: 'Exhausts', note: 'Slip-ons and full systems' },
  { name: 'Brakes', note: 'Discs, calipers and pads' },
  { name: 'Suspension', note: 'Shocks and fork upgrades' },
  { name: 'Grips & Controls', note: 'Grips, levers and bar ends' },
  { name: 'Other', note: 'Everything else for your build' }
];
export const money = n => 'LKR ' + Number(n).toLocaleString('en-LK');

export function productSlug(name) {
  return String(name || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'product';
}

export function productPath(product, products) {
  const slug = productSlug(product.name);
  const duplicates = products.filter(p => productSlug(p.name) === slug);
  const uniqueSlug = duplicates.length > 1 ? `${slug}-${product.id}` : slug;
  return `/product/${encodeURIComponent(uniqueSlug)}`;
}

const LOGIN_SECURITY_KEY = 'dsc_login_security';
const MAX_LOGIN_FAILURES = 6;
const LOCKOUT_MS = 15 * 60 * 1000;

function readLoginSecurity() {
  try {
    const value = JSON.parse(localStorage.getItem(LOGIN_SECURITY_KEY) || '{}');
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
}

function writeLoginSecurity(value) {
  localStorage.setItem(LOGIN_SECURITY_KEY, JSON.stringify(value));
}

function loginKey(email) {
  return email.trim().toLowerCase();
}

function loginLock(email) {
  const state = readLoginSecurity()[loginKey(email)];
  if (!state) return null;
  if (state.lockedUntil && state.lockedUntil > Date.now()) return state;
  if (state.lockedUntil) {
    const all = readLoginSecurity();
    delete all[loginKey(email)];
    writeLoginSecurity(all);
  }
  return null;
}

function recordLoginFailure(email) {
  const key = loginKey(email);
  const all = readLoginSecurity();
  const previous = all[key] || { failures: 0 };
  const failures = previous.failures + 1;
  all[key] = { failures, lockedUntil: failures > MAX_LOGIN_FAILURES ? Date.now() + LOCKOUT_MS : 0 };
  writeLoginSecurity(all);
  return all[key];
}

function clearLoginFailures(email) {
  const all = readLoginSecurity();
  delete all[loginKey(email)];
  writeLoginSecurity(all);
}

function notifyAuthChange() {
  window.dispatchEvent(new Event('dsc-auth-change'));
}

function lockoutMessage(lock) {
  const minutes = Math.max(1, Math.ceil((lock.lockedUntil - Date.now()) / 60000));
  return `Too many failed login attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`;
}

// ---------- demo mode (no Supabase keys): data stays in this browser ----------
const KEY = 'dsc_demo_products';
const CATEGORY_KEY = 'dsc_demo_categories';
const samples = [
  ['Sample Slip-on Exhaust', 'Exhausts', 45000], ['Sample Drilled Brake Disc', 'Brakes', 18500],
  ['Sample Rear Shock Pair', 'Suspension', 32000], ['Sample Handlebar Grips', 'Grips & Controls', 3500]
].map(([name, category, price], i) => ({ id: i + 1, name, category, price, description: 'Sample item. Edit or delete it in the owner panel.', image_url: '', in_stock: i !== 3 }));
const demoGet = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v) return v; } catch {} localStorage.setItem(KEY, JSON.stringify(samples)); return samples; };
const demoSet = v => localStorage.setItem(KEY, JSON.stringify(v));
const demoCategories = () => {
  try {
    const value = JSON.parse(localStorage.getItem(CATEGORY_KEY));
    if (Array.isArray(value) && value.length) return value;
  } catch {}
  localStorage.setItem(CATEGORY_KEY, JSON.stringify(CATEGORIES));
  return CATEGORIES;
};
const demoSetCategories = value => localStorage.setItem(CATEGORY_KEY, JSON.stringify(value));
const toDataUrl = f => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); });

// ---------- products ----------
export async function listProducts() {
  if (!hasSupabase) return demoGet();
  const { data, error } = await supabase.from('products').select('*').order('id', { ascending: false });
  if (error) throw error;
  return data.map(normalizeProductImages);
}
export async function listCategories() {
  if (!hasSupabase) return demoCategories();
  const { data, error } = await supabase.from('categories').select('*').order('name');
  if (error) throw error;
  return data;
}
export async function saveCategory(category) {
  const row = { name: category.name.trim(), note: (category.note || '').trim() };
  if (!row.name) throw new Error('Category name is required.');
  if (!hasSupabase) {
    const all = demoCategories();
    if (category.id) demoSetCategories(all.map(x => (x.id === category.id ? { ...x, ...row } : x)));
    else demoSetCategories([...all, { ...row, id: `demo-${Date.now()}` }]);
    return;
  }
  const { error } = await (category.id
    ? supabase.from('categories').update(row).eq('id', category.id)
    : supabase.from('categories').insert(row));
  if (error) throw error;
}
export async function removeCategory(category) {
  const products = await listProducts();
  if (products.some(p => p.category === category.name)) throw new Error('Move or delete products in this category before deleting it.');
  if (!hasSupabase) return demoSetCategories(demoCategories().filter(x => x.id !== category.id));
  const { error } = await supabase.from('categories').delete().eq('id', category.id);
  if (error) throw error;
}
async function uploadImage(file) {
  if (!hasSupabase) return toDataUrl(file);
  const path = `${Date.now()}-${file.name.replace(/[^a-z0-9.]/gi, '_')}`;
  const { error } = await supabase.storage.from('product-images').upload(path, file);
  if (error) throw error;
  return supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl;
}
function normalizeProductImages(product) {
  const image_urls = Array.isArray(product.image_urls) && product.image_urls.length
    ? product.image_urls
    : (product.image_url ? [product.image_url] : []);
  return { ...product, image_urls, image_url: product.image_url || image_urls[0] || '' };
}
export async function saveProduct(p, files = []) {
  const currentImages = (p.image_urls?.length ? p.image_urls : (p.image_url ? [p.image_url] : []));
  const image_urls = [...currentImages, ...await Promise.all(Array.from(files).map(uploadImage))];
  const image_url = image_urls[0] || '';
  const row = { name: p.name.trim(), category: p.category, price: Number(p.price), description: (p.description || '').trim(), in_stock: p.in_stock, image_url, image_urls };
  if (!hasSupabase) {
    const all = demoGet();
    demoSet(p.id ? all.map(x => (x.id === p.id ? { ...x, ...row } : x)) : [{ ...row, id: Date.now() }, ...all]);
    return;
  }
  const { error } = await (p.id ? supabase.from('products').update(row).eq('id', p.id) : supabase.from('products').insert(row));
  if (error) throw error;
}
export async function setStock(id, in_stock) {
  if (!hasSupabase) return demoSet(demoGet().map(x => (x.id === id ? { ...x, in_stock } : x)));
  const { error } = await supabase.from('products').update({ in_stock }).eq('id', id);
  if (error) throw error;
}
export async function removeProduct(p) {
  if (!hasSupabase) return demoSet(demoGet().filter(x => x.id !== p.id));
  const { error } = await supabase.from('products').delete().eq('id', p.id);
  if (error) throw error;
  const marker = '/product-images/';
  const images = p.image_urls?.length ? p.image_urls : (p.image_url ? [p.image_url] : []);
  const paths = images.filter(url => url.includes(marker)).map(url => decodeURIComponent(url.split(marker)[1]));
  if (paths.length) {
    const { error: storageError } = await supabase.storage.from('product-images').remove(paths);
    if (storageError) throw storageError;
  }
}

// ---------- owner auth ----------
export const auth = {
  async session() {
    if (!hasSupabase) return localStorage.getItem('dsc_demo_admin') ? { email: 'demo@owner', owner: true } : null;
    const { data } = await supabase.auth.getSession();
    if (!data.session) return null;
    const { data: row } = await supabase.from('owners').select('user_id').eq('user_id', data.session.user.id).maybeSingle();
    return { userId: data.session.user.id, email: data.session.user.email, owner: Boolean(row) };
  },
  async signIn(email, password) {
    const lock = loginLock(email);
    if (lock) throw new Error(lockoutMessage(lock));
    if (hasSupabase) {
      const { data, error } = await supabase.rpc('check_login_allowed', { p_email: loginKey(email) });
      if (error) throw new Error(`Login security check failed: ${error.message}`);
      if (!data?.allowed) throw new Error(lockoutMessage({ lockedUntil: new Date(data.locked_until).getTime() }));
    }
    if (!hasSupabase) {
      if (password !== 'password123') {
        const result = recordLoginFailure(email);
        if (result.lockedUntil) throw new Error(lockoutMessage(result));
        throw new Error(`Wrong email or password. ${MAX_LOGIN_FAILURES + 1 - result.failures} attempt${MAX_LOGIN_FAILURES + 1 - result.failures === 1 ? '' : 's'} remaining.`);
      }
      clearLoginFailures(email);
      notifyAuthChange();
      return localStorage.setItem('dsc_demo_admin', '1');
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      const { data: failure, error: failureError } = await supabase.rpc('record_login_failure', { p_email: loginKey(email) });
      if (failureError) throw new Error(`Login security update failed: ${failureError.message}`);
      const result = recordLoginFailure(email);
      if (failure?.locked_until || result.lockedUntil) {
        throw new Error(lockoutMessage({ lockedUntil: failure?.locked_until ? new Date(failure.locked_until).getTime() : result.lockedUntil }));
      }
      const failures = failure?.failed_attempts || result.failures;
      throw new Error(`Wrong email or password. ${MAX_LOGIN_FAILURES + 1 - failures} attempt${MAX_LOGIN_FAILURES + 1 - failures === 1 ? '' : 's'} remaining.`);
    }
    await supabase.rpc('clear_login_failures');
    clearLoginFailures(email);
    notifyAuthChange();
  },
  async signUp(email, password) {
    if (!hasSupabase) return localStorage.setItem('dsc_demo_admin', '1');
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/admin` }
    });
    if (error) throw new Error(error.message);
    if (data.user && !data.session) return { needsConfirmation: true };
    return { needsConfirmation: false };
  },
  async listAccounts() {
    if (!hasSupabase) return [{ user_id: 'demo', email: 'demo@owner', is_owner: true }];
    const { data, error } = await supabase.rpc('list_accounts_for_owner');
    if (error) throw new Error(error.message);
    return data;
  },
  async promoteAccount(userId) {
    if (!hasSupabase) return;
    const { error } = await supabase.rpc('promote_account_to_owner', { p_user_id: userId });
    if (error) throw new Error(error.message);
  },
  async signOut() {
    if (hasSupabase) await supabase.auth.signOut();
    else localStorage.removeItem('dsc_demo_admin');
    notifyAuthChange();
  }
};
