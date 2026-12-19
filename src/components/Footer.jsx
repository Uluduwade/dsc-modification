import { Link } from 'react-router-dom';
import { PHONE, WA } from '../lib/data';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap foot-grid">
        <div>
          <div className="brand"><img src="/logo.webp" alt="" /><span>DSC Modification</span></div>
          <p className="muted">Bike modification parts. Order on WhatsApp.</p>
        </div>
        <div>
          <h4>Pages</h4>
          <Link to="/shop">Shop</Link><Link to="/about">About us</Link><Link to="/contact">Contact</Link>
        </div>
        <div>
          <h4>Talk to us</h4>
          <a href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer">WhatsApp {PHONE}</a>
          <a href="tel:+94724233665">Call {PHONE}</a>
        </div>
      </div>
      <div className="wrap legal"><span>© {new Date().getFullYear()} DSC Modification</span><Link to="/admin">Owner login</Link></div>
    </footer>
  );
}
