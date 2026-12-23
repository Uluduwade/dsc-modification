import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import TargetCursor from './components/TargetCursor.jsx';
import { useStore } from './store.jsx';
import { productPath } from './lib/data';
import Home from './pages/Home.jsx';
const Lightning = lazy(() => import('./components/Lightning.jsx'));
const Shop = lazy(() => import('./pages/Shop.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));
const ProductDetail = lazy(() => import('./pages/ProductDetail.jsx'));

const pageMetadata = {
  '/': ['DSC Modification | Bike Modification Parts Sri Lanka', 'Shop bike modification parts in Sri Lanka at DSC Modification. Find motorcycle exhausts, brakes, suspension, grips and more. Order on WhatsApp.'],
  '/shop': ['Bike Modification Parts & Accessories | DSC Modification', 'Explore motorcycle exhausts, brakes, suspension, grips and other bike modification parts at DSC Modification.'],
  '/about': ['About DSC Modification | Motorcycle Parts Sri Lanka', 'Learn about DSC Modification and our motorcycle parts, including exhausts, brakes, suspension and grips.'],
  '/contact': ['Contact DSC Modification | Motorcycle Parts', 'Contact DSC Modification on WhatsApp to ask about motorcycle parts, check stock or place an order.'],
  '/admin': ['Owner Login | DSC Modification', 'Owner login for DSC Modification.'],
};

function SearchMetadata({ pathname }) {
  const { products, loading } = useStore();
  useEffect(() => {
    let [title, description] = pageMetadata[pathname] || pageMetadata['/'];
    if (pathname.startsWith('/product/')) {
      const product = products.find(p => productPath(p, products) === pathname || `/product/${encodeURIComponent(String(p.id))}` === pathname);
      if (product) {
        title = `${product.name} | DSC Modification`;
        description = (product.description || `${product.name} motorcycle part. Contact DSC Modification to check availability and order on WhatsApp.`).replace(/\s+/g, ' ').trim().slice(0, 160);
      } else if (!loading) {
        title = 'Product unavailable | DSC Modification';
        description = 'Browse motorcycle parts and accessories at DSC Modification.';
      }
    }
    document.title = title;
    for (const [selector, content] of [['meta[name="description"]', description], ['meta[property="og:title"]', title], ['meta[property="og:description"]', description]]) {
      document.querySelector(selector)?.setAttribute('content', content);
    }
  }, [pathname, products, loading]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const [allowLightning, setAllowLightning] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const update = () => setAllowLightning(media.matches && (!navigator.hardwareConcurrency || navigator.hardwareConcurrency > 4) && (!navigator.deviceMemory || navigator.deviceMemory > 4));
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const showLightning = ['/shop', '/about', '/contact', '/admin'].includes(pathname) || pathname.startsWith('/product/');
  return (
    <>
      <SearchMetadata pathname={pathname} />
      <TargetCursor targetSelector="a, button, [role=button]" hideDefaultCursor spinDuration={3} />
      <Header />
      <main className={showLightning ? 'with-lightning' : undefined}>
        {showLightning && (
          <div className="page-lightning" aria-hidden="true">
            {allowLightning && <Suspense fallback={null}><Lightning color="#e93b32" bolts={1} branches={0.35} xOffset={0.4} angle={-12} glow={0.8} intensity={0.65} speed={0.35} flicker={0.12} fade={0.7} opacity={0.6} dpr={1} mouseInteraction={false} clickStrike={false} /></Suspense>}
          </div>
        )}
        <Suspense fallback={<section className="block"><div className="wrap muted">Loading page...</div></section>}><Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<Home />} />
        </Routes></Suspense>
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}
