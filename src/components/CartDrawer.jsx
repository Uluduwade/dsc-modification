import { useEffect, useState } from 'react';
import { money } from '../lib/data';
import { useStore } from '../store.jsx';

export default function CartDrawer() {
  const { open, setOpen, lines, total, setQty, checkout } = useStore();
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  useEffect(() => {
    const esc = e => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [setOpen]);
  return (
    <>
      <div className={'shade' + (open ? ' on' : '')} onClick={() => setOpen(false)} />
      <aside className={'drawer' + (open ? ' on' : '')} aria-label="Cart" aria-hidden={!open}>
        <div className="drawer-head"><h3>Your cart</h3><button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close cart">×</button></div>
        <div className="drawer-items">
          {lines.length === 0 && <p className="muted pad">Your cart is empty. Add parts from the shop.</p>}
          {lines.map(({ p, qty }) => (
            <div className="line" key={p.id}>
              <div className="grow"><strong>{p.name}</strong><span className="muted block">{money(p.price)}</span></div>
              <div className="qty">
                <button onClick={() => setQty(p.id, qty - 1)} aria-label="Decrease">−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(p.id, qty + 1)} aria-label="Increase">+</button>
              </div>
              <button className="icon-btn" onClick={() => setQty(p.id, 0)} aria-label={`Remove ${p.name}`}>×</button>
            </div>
          ))}
        </div>
        {lines.length > 0 && (
          <div className="drawer-foot">
            <div className="total"><span>Total</span><span>{money(total)}</span></div>
            <label htmlFor="cn">Your name</label><input id="cn" value={name} onChange={e => setName(e.target.value)} />
            <label htmlFor="ca">Delivery address and notes</label><textarea id="ca" rows="2" value={notes} onChange={e => setNotes(e.target.value)} />
            <button className="btn wa full" onClick={() => checkout(name, notes)}>Order on WhatsApp</button>
            <p className="muted small-note">Your order opens in WhatsApp. Payment and delivery are confirmed with the shop there.</p>
          </div>
        )}
      </aside>
    </>
  );
}
