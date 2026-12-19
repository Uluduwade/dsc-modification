import { Link, NavLink } from 'react-router-dom';
import { auth } from '../lib/data';
import { useStore } from '../store.jsx';

export default function Header() {
  const { count, setOpen, session } = useStore();
  return (
    <header className="site-header">
      <div className="wrap bar">
        <Link to="/" className="brand"><img src="/logo.webp" alt="" /><span>DSC Modification</span></Link>
        <nav aria-label="Main">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/about">About us</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          {session && <NavLink to="/admin">{session.owner ? 'Dashboard' : 'Account'}</NavLink>}
        </nav>
        {session && <button className="account-btn" onClick={() => auth.signOut()}>Log out</button>}
        <button className="cart-btn" onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`}>
          Cart<span className="cart-count">{count}</span>
        </button>
      </div>
    </header>
  );
}
