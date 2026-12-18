import { money, productPath } from '../lib/data';
import { useStore } from '../store.jsx';
import Icon from './Icon.jsx';
import { Link } from 'react-router-dom';

export default function ProductCard({ p }) {
  const { add, products } = useStore();
  return (
    <article className={'card' + (p.in_stock ? '' : ' out')}>
      <Link className="card-main" to={productPath(p, products)} aria-label={`View ${p.name}`}>
      <div className="card-img">
        {p.image_url ? <img src={p.image_url} alt={p.name} loading="lazy" /> : <Icon name={p.category} size={64} />}
        {!p.in_stock && <span className="badge">Out of stock</span>}
      </div>
      <div className="card-body">
        <span className="muted">{p.category}</span>
        <h3>{p.name}</h3>
        <span className="price">{money(p.price)}</span>
        <span className="card-view">View product <span aria-hidden="true">→</span></span>
      </div>
      </Link>
      <div className="card-actions">
        <div className="card-foot">
          <button className="btn small" disabled={!p.in_stock} onClick={() => add(p)}>{p.in_stock ? 'Add to cart' : 'Unavailable'}</button>
        </div>
      </div>
    </article>
  );
}
