import { supabase, hasSupabase } from './supabase';

export const WA = '94724233665';
export const PHONE = '+94 72 423 3665';
export const CATEGORIES = [
  { name: 'Exhausts', note: 'Slip-ons and full systems' },
  { name: 'Brakes', note: 'Discs, calipers and pads' },
  { name: 'Suspension', note: 'Shocks and fork upgrades' },
  { name: 'Grips & Controls', note: 'Grips, levers and bar ends' },
  { name: 'Other', note: 'Everything else for your build' }
];
export const money = n => 'LKR ' + Number(n).toLocaleString('en-LK');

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
  return data;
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
export async function saveProduct(p, file) {
  const image_url = file ? await uploadImage(file) : p.image_url || '';
  const row = { name: p.name.trim(), category: p.category, price: Number(p.price), description: (p.description || '').trim(), in_stock: p.in_stock, image_url };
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
  if (p.image_url && p.image_url.includes(marker)) await supabase.storage.from('product-images').remove([decodeURIComponent(p.image_url.split(marker)[1])]);
}

// ---------- owner auth ----------
export const auth = {
  async session() {
    if (!hasSupabase) return localStorage.getItem('dsc_demo_admin') ? { email: 'demo@owner', owner: true } : null;
    const { data } = await supabase.auth.getSession();
    if (!data.session) return null;
    const { data: row } = await supabase.from('owners').select('user_id').maybeSingle();
    return { email: data.session.user.email, owner: Boolean(row) };
  },
  async signIn(email, password) {
    if (!hasSupabase) return localStorage.setItem('dsc_demo_admin', '1');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error('Wrong email or password.');
  },
  async signUp(email, password) {
    if (!hasSupabase) return localStorage.setItem('dsc_demo_admin', '1');
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw new Error(error.message);
    if (!data.session) throw new Error('Check your email to confirm your account, then log in.');
  },
  async signOut() { hasSupabase ? await supabase.auth.signOut() : localStorage.removeItem('dsc_demo_admin'); }
};
