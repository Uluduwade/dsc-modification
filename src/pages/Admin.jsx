import { useCallback, useEffect, useState } from 'react';
import { auth, CATEGORIES, listCategories, listProducts, money, removeCategory, removeProduct, saveCategory, saveProduct, setStock } from '../lib/data';
import { hasSupabase } from '../lib/supabase';
import { useStore } from '../store.jsx';

const blank = { name: '', category: 'Exhausts', price: '', description: '', in_stock: true, image_url: '', image_urls: [] };

export default function Admin() {
  const [session, setSession] = useState(undefined);
  const check = useCallback(async () => setSession(await auth.session()), []);
  useEffect(() => { check(); }, [check]);
  if (session === undefined) return <section className="block"><div className="wrap muted">Loading...</div></section>;
  return (
    <section className="block">
      <div className="wrap">
        {!hasSupabase && <p className="notice">Demo mode: no database is connected, so changes are saved only in this browser. See the README to go live.</p>}
        {!session ? <Login onDone={check} /> : !session.owner ? <Denied onOut={check} /> : <Dashboard session={session} onOut={check} />}
      </div>
    </section>
  );
}

function Login({ onDone }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [notice, setNotice] = useState('');
  const submit = async e => {
    e.preventDefault(); setErr(''); setNotice('');
    try {
      if (mode === 'login') {
        await auth.signIn(email, pw);
        onDone();
      } else {
        const result = await auth.signUp(email, pw);
        if (result?.needsConfirmation) {
          setNotice('Account created. Check your email and confirm it before logging in.');
          setMode('login');
          setPw('');
        } else {
          onDone();
        }
      }
    } catch (x) { setErr(x.message); }
  };
  return (
    <form className="panel auth" onSubmit={submit}>
      <h1 className="page-title sm">{mode === 'login' ? 'Account login' : 'Create account'}</h1>
      {mode === 'signup' && <p className="muted small-note">Use a strong password. You must confirm your email before logging in.</p>}
      <label htmlFor="e">Email</label><input id="e" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
      <label htmlFor="p">Password (8+ characters)</label><input id="p" type="password" required minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={pw} onChange={e => setPw(e.target.value)} />
      {notice && <p className="notice" role="status">{notice}</p>}
      {err && <p className="err" role="alert">{err}</p>}
      <button className="btn full" style={{ marginTop: '1rem' }}>{mode === 'login' ? 'Log in' : 'Create account'}</button>
      <button type="button" className="text-link plain" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setErr(''); }}>
        {mode === 'login' ? 'First time here? Create an account' : 'Already have an account? Log in'}
      </button>
    </form>
  );
}

function Denied({ onOut }) {
  return (
    <div className="panel auth">
      <h1 className="page-title sm">No access</h1>
      <p className="muted">This account isn't the shop owner, so it can't manage products.</p>
      <button className="btn ghost" onClick={async () => { await auth.signOut(); onOut(); }}>Log out</button>
    </div>
  );
}

function Dashboard({ session, onOut }) {
  const { refresh } = useStore();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState('');
  const load = useCallback(async () => {
    const [productsResult, categoriesResult] = await Promise.allSettled([listProducts(), listCategories()]);
    if (productsResult.status === 'fulfilled') setItems(productsResult.value);
    else throw productsResult.reason;
    setCategories(categoriesResult.status === 'fulfilled' ? categoriesResult.value : CATEGORIES);
    if (categoriesResult.status === 'rejected') console.error('Could not load categories; using defaults:', categoriesResult.reason);
    await refresh();
  }, [refresh]);
  useEffect(() => { load(); }, [load]);
  const say = t => { setToast(t); setTimeout(() => setToast(''), 2200); };
  const act = async (fn, msg) => { try { await fn(); say(msg); await load(); } catch (e) { alert(e.message); } };

  return (
    <>
      <div className="head-row">
        <div><h1 className="page-title sm">Manage products</h1><p className="muted small-note">Logged in as {session.email}</p></div>
        <div className="row">
          <button className="btn" onClick={() => setEditing({ ...blank, category: categories[0]?.name || blank.category })}>Add product</button>
          <button className="btn ghost" onClick={async () => { await auth.signOut(); onOut(); }}>Log out</button>
        </div>
      </div>

      {editing && <ProductForm initial={editing} categories={categories} onCancel={() => setEditing(null)} onSaved={async () => { setEditing(null); say('Product saved'); await load(); }} />}

      <CategoryManager categories={categories} onChanged={load} onMessage={say} />

      <OwnerManager />

      {items.length === 0 ? <p className="muted">No products yet. Select Add product to create the first one.</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Image</th><th>Product</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {items.map(p => (
                <tr key={p.id}>
                  <td>{(p.image_urls?.[0] || p.image_url) ? <img src={p.image_urls?.[0] || p.image_url} alt="" /> : <div className="thumb" />}</td>
                  <td><strong>{p.name}</strong><span className="muted block">{p.category}</span></td>
                  <td>{money(p.price)}</td>
                  <td><span className={'pill ' + (p.in_stock ? 'in' : 'out')}>{p.in_stock ? 'In stock' : 'Out of stock'}</span></td>
                  <td><div className="row tight">
                    <button className="sm-btn" onClick={() => act(() => setStock(p.id, !p.in_stock), 'Stock updated')}>{p.in_stock ? 'Mark out of stock' : 'Mark in stock'}</button>
                    <button className="sm-btn" onClick={() => setEditing(p)}>Edit</button>
                    <button className="sm-btn del" onClick={() => confirm(`Delete "${p.name}"? This cannot be undone.`) && act(() => removeProduct(p), 'Product deleted')}>Delete</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

function OwnerManager() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setErr('');
    try { setAccounts(await auth.listAccounts()); } catch (e) { setErr(e.message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const promote = async account => {
    if (!confirm(`Give owner access to ${account.email}?`)) return;
    try { await auth.promoteAccount(account.user_id); await load(); } catch (e) { setErr(e.message); }
  };
  return <div className="panel owner-panel">
    <h2 className="page-title sm">Manage owner access</h2>
    <p className="muted small-note">Promoted owners can manage products, categories, and other owner accounts.</p>
    {err && <p className="err" role="alert">{err}</p>}
    {loading ? <p className="muted">Loading accounts...</p> : <div className="account-list">
      {accounts.map(account => <div className="account-row" key={account.user_id}>
        <span>{account.email}</span>
        {account.is_owner ? <span className="pill in">Owner</span> : <button className="sm-btn" onClick={() => promote(account)}>Promote to owner</button>}
      </div>)}
    </div>}
  </div>;
}

function CategoryManager({ categories, onChanged, onMessage }) {
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const submit = async e => {
    e.preventDefault();
    try { await saveCategory({ id: editing?.id, name, note }); setEditing(null); setName(''); setNote(''); onMessage('Category saved'); await onChanged(); } catch (x) { alert(x.message); }
  };
  const edit = category => { setEditing(category); setName(category.name); setNote(category.note || ''); };
  return <div className="panel category-panel">
    <div className="head-row"><div><h2 className="page-title sm">Manage categories</h2><p className="muted small-note">Categories appear in the shop filters and product form.</p></div></div>
    <form className="row category-form" onSubmit={submit}>
      <input aria-label="Category name" placeholder="Category name" required value={name} onChange={e => setName(e.target.value)} />
      <input aria-label="Category note" placeholder="Short description (optional)" value={note} onChange={e => setNote(e.target.value)} />
      <button className="btn">{editing ? 'Save category' : 'Add category'}</button>
      {editing && <button type="button" className="btn ghost" onClick={() => { setEditing(null); setName(''); setNote(''); }}>Cancel</button>}
    </form>
    <div className="category-list">{categories.map(c => <div className="category-row" key={c.id}><span><strong>{c.name}</strong>{c.note && <span className="muted block">{c.note}</span>}</span><span className="row tight"><button className="sm-btn" onClick={() => edit(c)}>Edit</button><button className="sm-btn del" onClick={() => confirm(`Delete "${c.name}"?`) && removeCategory(c).then(() => { onMessage('Category deleted'); onChanged(); }).catch(x => alert(x.message))}>Delete</button></span></div>)}</div>
  </div>;
}

function ProductForm({ initial, categories, onCancel, onSaved }) {
  const [f, setF] = useState(initial);
  const [files, setFiles] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));
  const removeImage = url => setF(s => {
    const image_urls = (s.image_urls?.length ? s.image_urls : (s.image_url ? [s.image_url] : [])).filter(image => image !== url);
    return { ...s, image_urls, image_url: image_urls[0] || '' };
  });
  const submit = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await saveProduct(f, files); onSaved(); } catch (x) { setErr(x.message || 'Could not save.'); setBusy(false); }
  };
  return (
    <form className="panel form" onSubmit={submit}>
      <h3>{f.id ? 'Edit product' : 'Add product'}</h3>
      <div className="formgrid">
        <div><label htmlFor="f1">Name</label><input id="f1" required value={f.name} onChange={e => set('name', e.target.value)} /></div>
        <div><label htmlFor="f2">Category</label><select id="f2" value={f.category} onChange={e => set('category', e.target.value)}>{(categories.length ? categories : CATEGORIES).map(c => <option key={c.name}>{c.name}</option>)}</select></div>
        <div><label htmlFor="f3">Price (LKR)</label><input id="f3" type="number" min="0" step="0.01" required value={f.price} onChange={e => set('price', e.target.value)} /></div>
        <div><label htmlFor="f4">Availability</label><select id="f4" value={f.in_stock ? '1' : '0'} onChange={e => set('in_stock', e.target.value === '1')}><option value="1">In stock</option><option value="0">Out of stock</option></select></div>
      </div>
      <label htmlFor="f5">Description</label><textarea id="f5" rows="3" value={f.description || ''} onChange={e => set('description', e.target.value)} />
      <label htmlFor="f6">Product photos (optional)</label>
      {(f.image_urls?.length ? f.image_urls : (f.image_url ? [f.image_url] : [])).length > 0 && <div className="product-photo-list">
        {(f.image_urls?.length ? f.image_urls : [f.image_url]).map((url, index) => <div className="product-photo-item" key={url}>
          <img src={url} alt={`Product photo ${index + 1}`} />
          <button type="button" className="sm-btn del" onClick={() => removeImage(url)}>Remove</button>
        </div>)}
      </div>}
      <input id="f6" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e => setFiles(Array.from(e.target.files || []))} />
      <p className="muted small-note">Select multiple photos to add a gallery. Existing photos are kept unless removed above.</p>
      {err && <p className="err" role="alert">{err}</p>}
      <div className="row" style={{ marginTop: '1rem' }}>
        <button className="btn" disabled={busy}>{busy ? 'Saving...' : 'Save product'}</button>
        <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
