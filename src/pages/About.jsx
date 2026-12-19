import { Link } from 'react-router-dom';
export default function About() {
  return (
    <section className="block">
      <div className="wrap two">
        <div>
          <h1 className="page-title">About DSC Modification</h1>
          <p className="lead">We supply bike modification parts: performance exhausts, brake discs and calipers, suspension, grips and other upgrades for your motorbike.</p>
          <p className="muted body">Ordering is simple. Choose your parts on this site, send the order to us on WhatsApp, and we confirm availability, price and delivery with you personally.</p>
          <p className="muted body">Not sure what fits your bike? Message us before you order and we'll help you pick.</p>
          <Link className="btn" to="/contact">Contact us</Link>
        </div>
        <div className="hero-art small"><span className="slab" /><img src="/logo.webp" alt="DSC Modification logo" /></div>
      </div>
    </section>
  );
}
