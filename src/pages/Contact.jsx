import { useState } from 'react';
import { PHONE, WA } from '../lib/data';

export default function Contact() {
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const send = e => {
    e.preventDefault();
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(`Hello DSC Modification, my name is ${name.trim()}.\n\n${msg.trim()}`)}`, '_blank', 'noopener');
  };
  return (
    <section className="block">
      <div className="wrap two">
        <div>
          <h1 className="page-title">Contact us</h1>
          <p className="lead">WhatsApp is the fastest way to reach us. Ask about a part, check stock, or place an order.</p>
          <div className="panel">
            <div className="big">{PHONE}</div>
            <div className="row">
              <a className="btn wa" href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
              <a className="btn ghost" href="tel:+94724233665">Call</a>
            </div>
          </div>
        </div>
        <form className="panel" onSubmit={send}>
          <h3>Send us a message</h3>
          <label htmlFor="mn">Your name</label><input id="mn" required value={name} onChange={e => setName(e.target.value)} />
          <label htmlFor="mm">Message</label><textarea id="mm" rows="5" required value={msg} onChange={e => setMsg(e.target.value)} placeholder="Which part, and which bike model?" />
          <button className="btn wa" style={{ marginTop: '1rem' }}>Send on WhatsApp</button>
          <p className="muted small-note">This opens WhatsApp with your message ready to send.</p>
        </form>
      </div>
    </section>
  );
}
