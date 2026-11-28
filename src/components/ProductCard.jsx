import { money } from '../lib/data';
import { useStore } from '../store.jsx';
import Icon from './Icon.jsx';

export default function ProductCard({ p }) {
  const { add } = useStore();
  return (
    <article className={'card' + (p.in_stock ? '' : ' out')}>
      <div className="card-img">
        {p.image_url ? <img src={p.image_url} alt={p.name} loading="lazy" /> : <Icon name={p.category} size={64} />}
        {!p.in_stock && <span className="badge">Out of stock</span>}
      </div>
      <div className="card-body">
        <span className="muted">{p.category}</span>
        <h3>{p.name}</h3>
        {p.description && <p className="muted desc">{p.description}</p>}
        <div className="card-foot">
          <span className="price">{money(p.price)}</span>
          <button className="btn small" disabled={!p.in_stock} onClick={() => add(p)}>{p.in_stock ? 'Add to cart' : 'Unavailable'}</button>
        </div>
      </div>
    </article>
  );
}
