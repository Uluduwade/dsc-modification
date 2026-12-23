import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { money } from '../lib/data';
import { useStore } from '../store.jsx';
import Icon from './Icon.jsx';

export default function CartDrawer() {
  const { open, setOpen, lines, subtotal, delivery, total, setQty, checkout } = useStore();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [phone1, setPhone1] = useState('');
  const [phone2, setPhone2] = useState('');
  const [notes, setNotes] = useState('');
  const [photoError, setPhotoError] = useState('');
  const downloadPhoto = async p => {
    const image = p.image_url || p.image_urls?.[0];
    setPhotoError('');
    try {
      const response = await fetch(image);
      if (!response.ok) throw new Error('Photo could not be downloaded');
      const blob = await response.blob();
      const extension = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' })[blob.type] || 'jpg';
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${p.name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'product'}-${p.id}.${extension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setPhotoError(`Could not download the photo for ${p.name}. Please try again.`);
    }
  };
  useEffect(() => {
    const esc = e => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [setOpen]);
  return (
    <>
      <div className={'shade' + (open ? ' on' : '')} onClick={() => setOpen(false)} />
      <aside className={'drawer' + (open ? ' on' : '')} aria-label="Cart" aria-hidden={!open} inert={open ? undefined : ''}>
        <div className="drawer-head"><div><span className="cart-kicker">YOUR SELECTION</span><h3>Your cart <span className="cart-item-count">{lines.length}</span></h3></div><button className="icon-btn cart-close" onClick={() => setOpen(false)} aria-label="Close cart">×</button></div>
        <div className="drawer-items">
          {lines.length === 0 && <div className="cart-empty"><span className="cart-empty-icon"><Icon name="Other" size={40} /></span><h3>Your cart is empty</h3><p className="muted">Find the right parts for your next upgrade.</p><Link className="btn" to="/shop" onClick={() => setOpen(false)}>Explore the shop <span aria-hidden="true">→</span></Link></div>}
          {lines.map(({ p, qty }) => (
            <div className="line" key={p.id}>
              <div className="cart-product-image">{(p.image_url || p.image_urls?.[0]) ? <img src={p.image_url || p.image_urls[0]} alt="" /> : <Icon name={p.category} size={34} />}</div>
              <div className="cart-product-info">
                <span className="cart-product-category">{p.category}</span>
                <strong>{p.name}</strong>
                <span className="cart-product-price">{money(p.price)} <span className="muted">/ item</span></span>
                {(p.image_url || p.image_urls?.[0]) && <button className="cart-download-photo" type="button" onClick={() => downloadPhoto(p)}>Download photo</button>}
                <div className="cart-product-controls">
                  <div className="qty">
                    <button onClick={() => setQty(p.id, qty - 1)} aria-label={`Decrease quantity of ${p.name}`}>−</button>
                    <span>{qty}</span>
                    <button onClick={() => setQty(p.id, qty + 1)} aria-label={`Increase quantity of ${p.name}`}>+</button>
                  </div>
                  <span className="cart-line-total">{money(p.price * qty)}</span>
                </div>
              </div>
              <button className="cart-remove" onClick={() => setQty(p.id, 0)} aria-label={`Remove ${p.name}`}>×</button>
            </div>
          ))}
        </div>
        {photoError && <p className="cart-photo-error" role="alert">{photoError}</p>}
        {lines.length > 0 && (
          <form className="drawer-foot" onSubmit={e => { e.preventDefault(); checkout({ name, address, city, phone1, phone2, notes }); }}>
            <div className="cart-summary"><h4>Order summary</h4><div className="cart-summary-row"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            <div className="cart-summary-row"><span>Delivery</span><span>{money(delivery)}</span></div>
            <div className="total"><span>Total</span><span>{money(total)}</span></div></div>
            <div className="cart-delivery-heading"><span className="cart-kicker">ALMOST THERE</span><h3>Delivery details</h3><p className="muted">Where should we send your order?</p></div>
            <label htmlFor="cn">Name</label><input id="cn" autoComplete="name" required value={name} onChange={e => setName(e.target.value)} />
            <label htmlFor="ca">Address</label><textarea id="ca" rows="2" autoComplete="street-address" required value={address} onChange={e => setAddress(e.target.value)} />
            <label htmlFor="cc">City</label><input id="cc" autoComplete="address-level2" required value={city} onChange={e => setCity(e.target.value)} />
            <label htmlFor="cp1">Phone No. 1</label><input id="cp1" type="tel" autoComplete="tel" required value={phone1} onChange={e => setPhone1(e.target.value)} />
            <label htmlFor="cp2">Phone No. 2 <span className="muted">(optional)</span></label><input id="cp2" type="tel" value={phone2} onChange={e => setPhone2(e.target.value)} />
            <label htmlFor="cnotes">Delivery notes <span className="muted">(optional)</span></label><textarea id="cnotes" rows="2" value={notes} onChange={e => setNotes(e.target.value)} />
            <button className="btn wa full" type="submit">Order on WhatsApp</button>
            <p className="muted small-note">Download each product photo above, then attach it to your order in WhatsApp. Payment and delivery are confirmed with the shop there.</p>
          </form>
        )}
      </aside>
    </>
  );
}
