import { Link, NavLink } from 'react-router-dom';
import { useStore } from '../store.jsx';

export default function Header() {
  const { count, setOpen } = useStore();
  return (
    <header className="site-header">
      <div className="wrap bar">
        <Link to="/" className="brand"><img src="/logo.png" alt="" /><span>DSC Modification</span></Link>
        <nav aria-label="Main">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/about">About us</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </nav>
        <button className="cart-btn" onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`}>
          Cart<span className="cart-count">{count}</span>
        </button>
      </div>
    </header>
  );
}
