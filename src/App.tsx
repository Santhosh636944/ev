import React, { lazy, Suspense, useEffect } from 'react';
import { initSmoothScrolling } from './lib/scroll';
import { CartProvider, useCart } from './store/cartStore';
import { Preloader } from './components/Preloader/Preloader';
import { Header } from './components/Header/Header';
import { HeroSection } from './components/Hero/HeroSection';
import { ShowroomConfigurator } from './components/Showroom/ShowroomConfigurator';
import { OffersBand } from './components/Offers/OffersBand';
import { CartDrawer } from './components/Cart/CartDrawer';
import { TestRideModal } from './components/Modals/TestRideModal';

const RidersCorridor = lazy(() =>
  import('./components/Riders/RidersCorridor').then((m) => ({ default: m.RidersCorridor }))
);
const CategoriesSection = lazy(() =>
  import('./components/Categories/CategoriesSection').then((m) => ({ default: m.CategoriesSection }))
);
const EngineeringSection = lazy(() =>
  import('./components/Engineering/EngineeringSection').then((m) => ({
    default: m.EngineeringSection,
  }))
);
const RiderStoriesWheel = lazy(() =>
  import('./components/Stories/RiderStoriesWheel').then((m) => ({
    default: m.RiderStoriesWheel,
  }))
);
const ExchangeSection = lazy(() =>
  import('./components/Exchange/ExchangeSection').then((m) => ({ default: m.ExchangeSection }))
);
const Footer = lazy(() =>
  import('./components/Footer/Footer').then((m) => ({ default: m.Footer }))
);

const SectionFallback: React.FC = () => (
  <div className="h-64 bg-[#101113] flex items-center justify-center text-xs text-[#777D82]">
    Loading experience...
  </div>
);

const ToastNotification: React.FC = () => {
  const { toastMessage } = useCart();
  if (!toastMessage) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[130] max-w-sm px-4 py-3 rounded-[6px] border border-[#B5E61D]/50 bg-[#101113] text-xs font-medium text-[#F7F7F2] shadow-2xl"
    >
      <span className="text-[#B5E61D] font-bold mr-2">ATHER EVILLE</span>
      {toastMessage}
    </div>
  );
};

function ShowroomShell() {
  useEffect(() => {
    const cleanup = initSmoothScrolling();
    return cleanup;
  }, []);

  return (
    <div className="min-h-screen bg-[#101113] text-[#F7F7F2]">
      <a href="#main-content" className="ae-skip-link">
        Skip to main content
      </a>

      <Preloader />
      <Header />

      <main id="main-content">
        <HeroSection />
        <ShowroomConfigurator />

        <Suspense fallback={<SectionFallback />}>
          <RidersCorridor />
          <OffersBand />
          <CategoriesSection />
          <EngineeringSection />
          <RiderStoriesWheel />
          <ExchangeSection />
        </Suspense>
      </main>

      <Suspense fallback={<SectionFallback />}>
        <Footer />
      </Suspense>

      <CartDrawer />
      <TestRideModal />
      <ToastNotification />
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <ShowroomShell />
    </CartProvider>
  );
}
