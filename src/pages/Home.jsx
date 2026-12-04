import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES, PHONE, WA } from '../lib/data';
import { useStore } from '../store.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Icon from '../components/Icon.jsx';

const ticker = ['Exhausts', 'Brakes', 'Suspension', 'Grips & Controls', 'Order on WhatsApp'];

export default function Home() {
  const { products, categories, loading } = useStore();
  const nav = useNavigate();
  const latest = products.slice(0, 4);
  return (
    <div className="home-page">
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <h1>Upgrade<br />your ride.</h1>
            <p className="lead">Exhausts, brakes, suspension and grips for riders who want more from their bike. Choose your parts, send the order on WhatsApp, and we confirm it with you directly.</p>
            <div className="row">
              <Link className="btn" to="/shop">Shop parts</Link>
              <a className="btn ghost" href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
            </div>
          </div>
          <div className="hero-art"><span className="slab" /><img src="/logo.png" alt="DSC Modification logo" /></div>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">{[...ticker, ...ticker, ...ticker, ...ticker].map((t, i) => <span key={i}>{t}</span>)}</div>
      </div>

      <section className="block">
        <div className="wrap">
          <h2>Shop by part</h2>
          <div className="cats">
            {(categories.length ? categories : CATEGORIES).map(c => (
              <button key={c.name} className="cat" onClick={() => nav('/shop?cat=' + encodeURIComponent(c.name))}>
                <Icon name={c.name} /><h3>{c.name}</h3><p className="muted">{c.note}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="block alt">
        <div className="wrap">
          <div className="head-row"><h2>Latest parts</h2><Link to="/shop" className="text-link">View the full shop</Link></div>
          {loading ? <p className="muted">Loading parts...</p> : latest.length ? <div className="grid">{latest.map(p => <ProductCard key={p.id} p={p} />)}</div> : <p className="muted">New parts are coming soon.</p>}
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <h2>How ordering works</h2>
          <ol className="steps">
            <li><span className="n">1</span><h3>Pick your parts</h3><p className="muted">Browse the shop and add what you need to your cart.</p></li>
            <li><span className="n">2</span><h3>Send on WhatsApp</h3><p className="muted">One tap sends your full order to the shop with your name and address.</p></li>
            <li><span className="n">3</span><h3>We confirm with you</h3><p className="muted">We reply with availability, final price and delivery details.</p></li>
          </ol>
        </div>
      </section>

      <section className="cta">
        <div className="wrap cta-in">
          <div><h2>Not sure what fits your bike?</h2><p className="lead">Message us the model and the part you want. We'll help you choose.</p></div>
          <a className="btn wa" href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer">WhatsApp {PHONE}</a>
        </div>
      </section>
    </div>
  );
}
