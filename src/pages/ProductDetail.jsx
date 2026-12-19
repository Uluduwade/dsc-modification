import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { money, productPath } from '../lib/data';
import { useStore } from '../store.jsx';
import Icon from '../components/Icon.jsx';

export default function ProductDetail() {
  const { slug } = useParams();
  const { products, loading, add } = useStore();
  const [selectedImage, setSelectedImage] = useState(null);
  const product = products.find(p => productPath(p, products) === `/product/${encodeURIComponent(slug)}`)
    || products.find(p => String(p.id) === slug);

  if (loading) {
    return <section className="block"><div className="wrap muted">Loading product...</div></section>;
  }

  if (!product) {
    return (
      <section className="block">
        <div className="wrap product-missing">
          <span className="eyebrow">Product unavailable</span>
          <h1 className="page-title">Can’t find that part.</h1>
          <p className="muted">It may have been removed or the link may be incorrect.</p>
          <Link className="btn" to="/shop">Back to the shop</Link>
        </div>
      </section>
    );
  }

  const images = product.image_urls?.length ? product.image_urls : (product.image_url ? [product.image_url] : []);
  const activeImage = images.includes(selectedImage) ? selectedImage : images[0];

  return (
    <section className="block product-detail-section">
      <div className="wrap">
        <Link className="product-back" to="/shop"><span aria-hidden="true">←</span> Back to shop</Link>
        <article className="product-detail">
          <div className="product-detail-media">
          <div className="product-detail-image">
            {activeImage ? <img src={activeImage} alt={product.name} /> : <Icon name={product.category} size={96} />}
            {!product.in_stock && <span className="badge">Out of stock</span>}
            <span className="product-media-label" aria-hidden="true">DSC / PERFORMANCE PARTS</span>
          </div>
          {images.length > 1 && <div className="product-gallery" aria-label="Product photos">
            {images.map((image, index) => <button type="button" className={'product-gallery-thumb' + (activeImage === image ? ' active' : '')} key={image} onClick={() => setSelectedImage(image)} aria-label={`View photo ${index + 1}`} aria-pressed={activeImage === image}>
              <img src={image} alt="" />
            </button>)}
          </div>}
          </div>
          <div className="product-detail-info">
            <span className="eyebrow">{product.category}</span>
            <h1>{product.name}</h1>
            <div className="product-stock">
              <span className={product.in_stock ? 'stock-dot' : 'stock-dot unavailable'} />
              {product.in_stock ? 'Available now' : 'Currently unavailable'}
            </div>
            <div className="product-price-block"><span>Price</span><p className="product-detail-price">{money(product.price)}</p></div>
            <div className="product-description">
              <h2>Details</h2>
              <p>{product.description || 'Contact us for more information about this product.'}</p>
            </div>
            <button className="btn product-add" disabled={!product.in_stock} onClick={() => add(product)}>
              {product.in_stock ? 'Add to cart' : 'Unavailable'}
            </button>
            <div className="product-help"><strong>Not sure if it fits?</strong><p className="muted">Tell us your bike model and we'll help you find the right part.</p><Link to="/contact">Contact our team <span aria-hidden="true">→</span></Link></div>
          </div>
        </article>
      </div>
    </section>
  );
}
