import { money, productPath } from '../lib/data';
import { useStore } from '../store.jsx';
import Icon from './Icon.jsx';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';

export default function ProductCard({ p }) {
  const { add, products } = useStore();
  const images = p.image_urls?.length ? p.image_urls : (p.image_url ? [p.image_url] : []);
  const [previewing, setPreviewing] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    if (!previewing || images.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let interval;
    const delay = window.setTimeout(() => {
      setImageIndex(1);
      interval = window.setInterval(() => setImageIndex(index => (index + 1) % images.length), 1800);
    }, 900);
    return () => { window.clearTimeout(delay); window.clearInterval(interval); };
  }, [previewing, images.length]);

  useEffect(() => { setImageIndex(0); setPreviewing(false); }, [p.id]);
  const stopPreview = () => { setPreviewing(false); setImageIndex(0); };
  return (
    <article className={'card' + (p.in_stock ? '' : ' out')}>
      <Link className="card-main" to={productPath(p, products)} aria-label={`View ${p.name}`}
        onPointerEnter={e => { if (e.pointerType === 'mouse') setPreviewing(true); }} onPointerLeave={stopPreview}
        onFocus={() => setPreviewing(true)} onBlur={stopPreview}>
        <div className="card-img">
          {images.length ? <img src={images[imageIndex] || images[0]} alt="" loading="lazy" decoding="async" /> : <Icon name={p.category} size={64} />}
          {images.length > 1 && <span className="card-image-count" aria-hidden="true">{imageIndex + 1} / {images.length}</span>}
          <span className={'card-stock' + (p.in_stock ? '' : ' unavailable')}>{p.in_stock ? 'In stock' : 'Out of stock'}</span>
        </div>
        <div className="card-body">
          <span className="card-category">{p.category}</span>
          <h3>{p.name}</h3>
          <span className="card-view">View product <span aria-hidden="true">→</span></span>
          <span className="price">{money(p.price)}</span>
        </div>
      </Link>
      <div className="card-actions">
        <div className="card-foot">
          <button className="btn small" disabled={!p.in_stock} onClick={() => add(p)}>{p.in_stock ? 'Add to cart' : 'Unavailable'}{p.in_stock && <span aria-hidden="true"> +</span>}</button>
        </div>
      </div>
    </article>
  );
}
