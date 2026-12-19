import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import TargetCursor from './components/TargetCursor.jsx';
import Home from './pages/Home.jsx';
const Lightning = lazy(() => import('./components/Lightning.jsx'));
const Shop = lazy(() => import('./pages/Shop.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));
const ProductDetail = lazy(() => import('./pages/ProductDetail.jsx'));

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
