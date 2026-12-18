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
          {p.image_url ? <img src={p.image_url} alt="" loading="lazy" /> : <Icon name={p.category} size={64} />}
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
