import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { money, productPath } from '../lib/data';
import { useStore } from '../store.jsx';
import Icon from '../components/Icon.jsx';

export default function ProductDetail() {
  const { slug } = useParams();
  const { products, loading, add } = useStore();
  const [selectedImage, setSelectedImage] = useState(null);
  const [zoomed, setZoomed] = useState(false);
  const pointerType = useRef('mouse');
  useEffect(() => { setSelectedImage(null); setZoomed(false); }, [slug]);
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
  const activeIndex = images.indexOf(activeImage);
  const selectImage = image => { setSelectedImage(image); setZoomed(false); };
  const moveZoom = event => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100));
    const y = Math.max(0, Math.min(100, (event.clientY - rect.top) / rect.height * 100));
    event.currentTarget.style.setProperty('--zoom-x', `${x}%`);
    event.currentTarget.style.setProperty('--zoom-y', `${y}%`);
  };

  return (
    <section className="block product-detail-section">
      <div className="wrap">
        <Link className="product-back" to="/shop"><span aria-hidden="true">←</span> Back to shop</Link>
        <article className="product-detail">
          <div className="product-detail-media">
          <div className="product-detail-image">
            {activeImage ? (
              <button type="button" className={'product-image-zoom' + (zoomed ? ' is-zoomed' : '')}
                onPointerDown={event => { pointerType.current = event.pointerType; }}
                onClick={event => { if (event.detail === 0 || pointerType.current !== 'mouse') setZoomed(value => !value); }}
                onPointerEnter={event => { if (event.pointerType === 'mouse') { moveZoom(event); setZoomed(true); } }}
                onPointerMove={moveZoom}
                onPointerLeave={event => { if (event.pointerType === 'mouse') setZoomed(false); }}
                aria-label={zoomed ? 'Zoom out of product image' : 'Zoom in on product image'} aria-pressed={zoomed}>
                <img src={activeImage} alt={`${product.name}, photo ${activeIndex + 1} of ${images.length}`} />
                <span className="product-zoom-hint" aria-hidden="true">{zoomed ? 'Zoomed in' : 'Hover or tap to zoom'}</span>
              </button>
            ) : <Icon name={product.category} size={96} />}
            {images.length > 1 && <>
              <button className="product-image-nav previous" type="button" onClick={() => selectImage(images[(activeIndex - 1 + images.length) % images.length])} aria-label="Previous photo">&#8249;</button>
              <button className="product-image-nav next" type="button" onClick={() => selectImage(images[(activeIndex + 1) % images.length])} aria-label="Next photo">&#8250;</button>
            </>}
            {!product.in_stock && <span className="badge">Out of stock</span>}
            <span className="product-media-label" aria-hidden="true">DSC / PERFORMANCE PARTS</span>
          </div>
          {images.length > 1 && <div className="product-gallery-section">
            <div className="product-gallery-heading"><span>PRODUCT PHOTOS</span><span>{activeIndex + 1} / {images.length}</span></div>
            <div className="product-gallery" aria-label="Product photos">
              {images.map((image, index) => <button type="button" className={'product-gallery-thumb' + (activeImage === image ? ' active' : '')} key={`${image}-${index}`} onClick={() => selectImage(image)} aria-label={`View photo ${index + 1} of ${images.length}`} aria-pressed={activeImage === image}>
                <img src={image} alt="" loading="lazy" decoding="async" />
              </button>)}
            </div>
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
