import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CATEGORIES } from '../lib/data';
import { useStore } from '../store.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function Shop() {
  const { products, categories, loading } = useStore();
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') || '';
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('new');
  const cats = [...new Set([...(categories.length ? categories.map(c => c.name) : CATEGORIES.map(c => c.name)), ...products.map(p => p.category)])];
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const out = products.filter(p => (!cat || p.category === cat) && (!s || (p.name + ' ' + (p.description || '')).toLowerCase().includes(s)));
    if (sort === 'low') out.sort((a, b) => a.price - b.price);
    if (sort === 'high') out.sort((a, b) => b.price - a.price);
    return out;
  }, [products, cat, q, sort]);
  const pick = c => (c ? setParams({ cat: c }) : setParams({}));
  return (
    <section className="block">
      <div className="wrap">
        <h1 className="page-title">Shop bike modification parts</h1>
        <div className="chips">
          <button className={'chip' + (!cat ? ' on' : '')} onClick={() => pick('')}>All parts</button>
          {cats.map(c => <button key={c} className={'chip' + (cat === c ? ' on' : '')} onClick={() => pick(c)}>{c}</button>)}
        </div>
        <div className="tools">
          <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search parts" aria-label="Search parts" />
          <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort">
            <option value="new">Newest first</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
          </select>
        </div>
        {loading ? <p className="muted">Loading parts...</p> : list.length ? <div className="grid">{list.map(p => <ProductCard key={p.id} p={p} />)}</div> : <p className="muted">No parts match. Try another category or search.</p>}
      </div>
    </section>
  );
}
