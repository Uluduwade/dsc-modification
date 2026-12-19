import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES, PHONE, WA } from '../lib/data';
import { useStore } from '../store.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Icon from '../components/Icon.jsx';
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

/* Hero artwork: a spinning drilled brake disc, red caliper and a rotating text ring */
const polar = (r, a, c = 240) => [c + r * Math.cos((a * Math.PI) / 180), c + r * Math.sin((a * Math.PI) / 180)];

function Rotor() {
  const holesA = Array.from({ length: 24 }, (_, i) => polar(150, i * 15));
  const holesB = Array.from({ length: 24 }, (_, i) => polar(169, i * 15 + 7.5));
  const bolts = Array.from({ length: 5 }, (_, i) => polar(62, i * 72 - 90));
  const [x0, y0] = polar(152, -38);
  const [x1, y1] = polar(152, 38);
  return (
    <div className="rotor" aria-hidden="true">
      <svg viewBox="0 0 480 480">
        <defs>
          <radialGradient id="rtDisc" cx="50%" cy="50%" r="50%">
            <stop offset=".6" stopColor="#4a505b" />
            <stop offset=".86" stopColor="#d9dde3" />
            <stop offset="1" stopColor="#7b818c" />
          </radialGradient>
          <linearGradient id="rtCal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff6b5f" />
            <stop offset="1" stopColor="#a8221b" />
          </linearGradient>
          <path id="rtRing" d="M18 240a222 222 0 1 1 444 0a222 222 0 1 1 -444 0" />
        </defs>
        <g className="rotor-text">
          <text><textPath href="#rtRing" textLength="1390" lengthAdjust="spacing">PERFORMANCE PARTS / COLOMBO / EXHAUSTS / BRAKES / SUSPENSION / GRIPS / </textPath></text>
        </g>
        <g className="rotor-disc">
          <circle cx="240" cy="240" r="186" fill="url(#rtDisc)" stroke="#fff" strokeOpacity=".25" strokeWidth="2" />
          <circle cx="240" cy="240" r="124" fill="#20242c" stroke="#e93b32" strokeWidth="4" />
          {holesA.map(([x, y], i) => <circle key={`a${i}`} cx={x} cy={y} r="7" className="hole" />)}
          {holesB.map(([x, y], i) => <circle key={`b${i}`} cx={x} cy={y} r="5" className="hole" />)}
          <circle cx="240" cy="240" r="96" fill="#14171d" stroke="#fff" strokeOpacity=".18" strokeWidth="2" />
          {bolts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="11" fill="#d9dde3" stroke="#14171d" strokeWidth="3" />)}
          <circle cx="240" cy="240" r="30" fill="#d9dde3" />
          <circle cx="240" cy="240" r="13" fill="#14171d" />
        </g>
        <path d={`M${x0} ${y0}A152 152 0 0 1 ${x1} ${y1}`} stroke="url(#rtCal)" strokeWidth="56" strokeLinecap="round" fill="none" />
        <path d={`M${x0} ${y0}A152 152 0 0 1 ${x1} ${y1}`} stroke="#14171d" strokeOpacity=".7" strokeWidth="3" fill="none" />
      </svg>
      <span className="fchip fc1">Brakes</span>
      <span className="fchip fc2">Exhausts</span>
      <span className="fchip fc3">Suspension</span>
    </div>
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
        <div className="wrap hx-grid">
          <div>
            <Reveal><p className="eyebrow"><span /> PERFORMANCE PARTS / COLOMBO</p></Reveal>
            <h1 aria-label="Upgrade your ride."><SplitLines lines={['Upgrade', 'your ride.']} /></h1>
            <Reveal blur delay={500}>
              <p className="lead">Exhausts, brakes, suspension and grips for riders who want more from their bike. Choose your parts, send the order on WhatsApp, and we confirm it with you directly.</p>
            </Reveal>
            <Reveal delay={650}>
              <div className="row">
                <Magnet><Link className="btn" to="/shop">Shop parts</Link></Magnet>
                <Magnet><a className="btn ghost" href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer">Chat on WhatsApp</a></Magnet>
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
          <Reveal delay={300} className="hx-art"><Rotor /></Reveal>
        </div>
      </section>

      <div className="mq" aria-hidden="true">
        <Marquee items={ticker} />
        <Marquee items={[...ticker].reverse()} className="b2" />
      </div>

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
          <Reveal><h2>How ordering works</h2></Reveal>
          <ol className="flow">
            {[
              ['Pick your parts', 'Browse the shop and add what you need to your cart.'],
              ['Send on WhatsApp', 'One tap sends your full order to the shop with your name and address.'],
              ['We confirm with you', 'We reply with availability, final price and delivery details.'],
            ].map(([t, d], i) => (
              <Reveal as="li" className="step" delay={i * 160} key={t}>
                <span className="n">{i + 1}</span>
                <h3>{t}</h3>
                <p className="muted">{d}</p>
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
