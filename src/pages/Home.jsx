import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES, PHONE, WA } from '../lib/data';
import { useStore } from '../store.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Icon from '../components/Icon.jsx';
import NeonBike from '../components/NeonBike.jsx';
import './home.css';

const ticker = ['Exhausts', 'Brakes', 'Suspension', 'Grips & Controls', 'Order on WhatsApp'];
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- small React Bits-style building blocks (no dependencies) ---------- */

function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold, rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen];
}

/* Fade / slide / blur in when scrolled into view */
function Reveal({ as: Tag = 'div', delay = 0, blur, className = '', children }) {
  const [ref, seen] = useInView();
  return (
    <Tag ref={ref} className={`rv${blur ? ' blur' : ''}${seen ? ' in' : ''} ${className}`} style={{ '--d': `${delay}ms` }}>
      {children}
    </Tag>
  );
}

/* Letters slide up out of a mask, one by one */
function SplitLines({ lines }) {
  let n = 0;
  return lines.map((line, li) => (
    <span className={`sl line${li}`} key={li} aria-hidden="true">
      {line.split(' ').map((word, wi) => (
        <span key={wi}>
          <span className="sw">
            {[...word].map((ch, ci) => (
              <span className="sc" style={{ '--i': n++ }} key={ci}>{ch}</span>
            ))}
          </span>{' '}
        </span>
      ))}
    </span>
  ));
}

/* Numbers count up when visible */
function CountUp({ to, suffix = '', duration = 1400 }) {
  const [ref, seen] = useInView(0.5);
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (reduced()) { setV(to); return; }
    let raf, t0 = null;
    const tick = (t) => {
      if (t0 === null) t0 = t;
      const p = Math.min((t - t0) / duration, 1);
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, to, duration]);
  return <span ref={ref}>{v}{suffix}</span>;
}

/* Element gently follows the cursor */
function Magnet({ children, strength = 0.3 }) {
  const ref = useRef(null);
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * strength}px, ${(e.clientY - r.top - r.height / 2) * strength}px)`;
  };
  const leave = () => { ref.current.style.transform = ''; };
  return <span className="magnet" ref={ref} onPointerMove={move} onPointerLeave={leave}>{children}</span>;
}

/* Infinite scrolling band */
function Marquee({ items, className = '' }) {
  const set = [...items, ...items];
  return (
    <div className={`mq-band ${className}`}>
      <div className="mq-track">
        {[0, 1].map((g) => (
          <div className="mq-group" key={g}>
            {set.map((t, i) => <span className="mq-i" key={i}>{t}</span>)}
          </div>
        ))}
      </div>
    </div>
  );
}

/* Card with a red spotlight that follows the cursor */
function Tile({ c, i, onGo }) {
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <Reveal delay={i * 70} className="stretch">
      <button className="tile" onPointerMove={move} onClick={onGo}>
        <span className="tile-ic"><Icon name={c.name} /></span>
        <h3>{c.name}</h3>
        <p className="muted">{c.note}</p>
        <span className="tile-go">Shop now</span>
      </button>
    </Reveal>
  );
}

/* ---------- page ---------- */

export default function Home() {
  const { products, categories, loading } = useStore();
  const nav = useNavigate();
  const latest = products.slice(0, 4);
  const cats = categories.length ? categories : CATEGORIES;

  return (
    <div className="home-page home-v2">
      <section className="hx">
        <div className="hx-art" aria-hidden="true"><NeonBike /></div>
        <div className="wrap hx-grid">
          <div>
            <Reveal><p className="eyebrow"><span /> PERFORMANCE PARTS / COLOMBO</p></Reveal>
            <h1 aria-label="Your ride. Your rules."><SplitLines lines={['Your ride.', 'Your rules.']} /></h1>
            <Reveal blur delay={500}>
              <p className="lead">DSC Modification supplies bike modification parts in Sri Lanka, including motorcycle exhausts, brakes, suspension and grips. Choose your parts, send the order on WhatsApp, and we confirm it with you directly.</p>
            </Reveal>
            <Reveal delay={650}>
              <div className="row">
                <Link className="btn" to="/shop">Shop parts</Link>
                <a className="btn ghost" href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
              </div>
            </Reveal>
            <Reveal delay={800}>
              <div className="hx-stats">
                <div className="hx-stat"><span className="hx-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" /></svg></span><strong><CountUp to={cats.length} /></strong><span className="hx-stat-label">Part categories</span></div>
                <div className="hx-stat"><span className="hx-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="12" cy="12" r="8" /><path d="M12 7v5l3 2" /></svg></span><strong><CountUp to={24} suffix="h" /></strong><span className="hx-stat-label">Fast replies</span></div>
                <div className="hx-stat"><span className="hx-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9Z" /></svg></span><strong><CountUp to={100} suffix="%" /></strong><span className="hx-stat-label">Rider focused</span></div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <div className="mq" aria-hidden="true">
        <Marquee items={ticker} />
        <Marquee items={[...ticker].reverse()} className="b2" />
      </div>

      <section className="sec dark">
        <div className="wrap">
          <Reveal className="sec-head">
            <div>
              <p className="eyebrow"><span /> CURATED FOR THE STREET</p>
              <h2>Latest parts</h2>
            </div>
            <Link to="/shop" className="text-link">View the full shop</Link>
          </Reveal>
          {loading ? <p className="muted">Loading parts...</p> : latest.length ? (
            <div className="grid">
              {latest.map((p, i) => <Reveal key={p.id} delay={i * 90} className="stretch"><ProductCard p={p} /></Reveal>)}
            </div>
          ) : <p className="muted">New parts are coming soon.</p>}
        </div>
      </section>

      <section className="sec light">
        <div className="wrap">
          <Reveal className="sec-head">
            <div>
              <p className="eyebrow"><span /> FIND YOUR EDGE</p>
              <h2>Shop by part</h2>
              <p className="muted">Small upgrades. Big changes in the way your bike feels.</p>
            </div>
          </Reveal>
          <div className="tiles">
            {cats.map((c, i) => (
              <Tile key={c.name} c={c} i={i} onGo={() => nav('/shop?cat=' + encodeURIComponent(c.name))} />
            ))}
          </div>
        </div>
      </section>

      <section className="sec order-section">
        <div className="wrap">
          <Reveal className="order-heading">
            <div><p className="eyebrow"><span /> SIMPLE FROM START TO FINISH</p><h2>Ready to upgrade?</h2></div>
            <p>Three simple steps from finding your parts to getting your order confirmed.</p>
          </Reveal>
          <ol className="order-steps">
            {[
              ['01', 'Pick your parts', 'Browse the shop and add your favourite upgrades to your cart.', 'cart'],
              ['02', 'Send on WhatsApp', 'Add your delivery details and open your order in WhatsApp.', 'message'],
              ['03', 'We confirm with you', 'We will confirm availability, final price and delivery details.', 'check'],
            ].map(([number, title, description, icon], i) => (
              <Reveal as="li" className="order-step" delay={i * 120} key={number}>
                <div className="order-step-top"><span className="order-number">{number}</span><span className="order-icon" aria-hidden="true">
                  {icon === 'cart' && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4h2l2 10h10l2-7H6M9 19h.01M17 19h.01" /><circle cx="9" cy="19" r="1" /><circle cx="17" cy="19" r="1" /></svg>}
                  {icon === 'message' && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 11a8 8 0 0 1-8 8 8 8 0 0 1-3.5-.8L4 20l1.4-4.1A8 8 0 1 1 20 11Z" /><path d="M9 11h6M9 8h6M9 14h4" /></svg>}
                  {icon === 'check' && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8" /><path d="m8 12 3 3 5-6" /></svg>}
                </span></div>
                <h3>{title}</h3><p>{description}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="cta2">
        <div className="wrap cta-in">
          <Reveal>
            <h2>Not sure what fits your bike?</h2>
            <p className="lead">Message us the model and the part you want. We'll help you choose.</p>
          </Reveal>
          <Reveal delay={150}>
            <Magnet strength={0.25}><a className="btn light" href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer">WhatsApp {PHONE}</a></Magnet>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
