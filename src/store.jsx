import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CATEGORIES, listCategories, listProducts, money, WA } from './lib/data';
import { auth } from './lib/data';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [cart, setCart] = useState(() => { try { return JSON.parse(localStorage.getItem('dsc_cart') || '{}'); } catch { return {}; } });
  const [session, setSession] = useState(undefined);

  const refreshSession = useCallback(async () => setSession(await auth.session()), []);
  useEffect(() => {
    refreshSession();
    window.addEventListener('dsc-auth-change', refreshSession);
    return () => window.removeEventListener('dsc-auth-change', refreshSession);
  }, [refreshSession]);

  const refresh = useCallback(async () => {
    const [productsResult, categoriesResult] = await Promise.allSettled([listProducts(), listCategories()]);
    if (productsResult.status === 'fulfilled') setProducts(productsResult.value);
    else console.error('Could not load products:', productsResult.reason);
    if (categoriesResult.status === 'fulfilled') setCategories(categoriesResult.value);
    else {
      console.error('Could not load categories; using default categories:', categoriesResult.reason);
      setCategories(CATEGORIES);
    }
    setLoading(false);
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => { localStorage.setItem('dsc_cart', JSON.stringify(cart)); }, [cart]);

  // remove anything that was deleted or went out of stock
  useEffect(() => {
    if (loading) return;
    setCart(c => {
      const n = {};
      for (const [id, q] of Object.entries(c)) { const p = products.find(x => String(x.id) === id); if (p && p.in_stock) n[id] = q; }
      return Object.keys(n).length === Object.keys(c).length ? c : n;
    });
  }, [products, loading]);

  const add = p => { setCart(c => ({ ...c, [p.id]: (c[p.id] || 0) + 1 })); setOpen(true); };
  const setQty = (id, q) => setCart(c => { const n = { ...c }; if (q <= 0) delete n[id]; else n[id] = Math.min(q, 99); return n; });
  const lines = Object.entries(cart).map(([id, qty]) => ({ p: products.find(x => String(x.id) === id), qty })).filter(l => l.p);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const subtotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
  const delivery = lines.length ? 450 : 0;
  const total = subtotal + delivery;

  const checkout = ({ name, address, city, phone1, phone2, notes }) => {
    const text = ['Hello DSC Modification, I would like to order:', '',
      ...lines.map((l, i) => {
        const image = l.p.image_urls?.[0] || l.p.image_url;
        let photo = '';
        try {
          const url = new URL(image);
          if (url.protocol === 'https:' || url.protocol === 'http:') photo = `\nPhoto: ${url.href}`;
        } catch { /* Local-only images cannot be opened by the shop. */ }
        return `${i + 1}. ${l.p.name} x${l.qty} - ${money(l.p.price * l.qty)}${photo}`;
      }),
      '', `Subtotal: ${money(subtotal)}`, `Delivery: ${money(delivery)}`, `Total: ${money(total)}`, '',
      `Name: ${name.trim()}`, `Address: ${address.trim()}`, `City: ${city.trim()}`,
      `Phone No. 1: ${phone1.trim()}`, `Phone No. 2: ${phone2.trim() || '-'}`,
      `Notes: ${notes.trim() || '-'}`].join('\n');
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  return <Ctx.Provider value={{ products, categories, loading, refresh, cart, lines, count, subtotal, delivery, total, add, setQty, open, setOpen, checkout, session, refreshSession }}>{children}</Ctx.Provider>;
}
