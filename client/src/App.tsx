import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Landing from './pages/Landing';
import Apply from './pages/Apply';
import Status from './pages/Status';
import StateLanding from './pages/StateLanding';
import ResumeBanner from './components/marketing/ResumeBanner';
import FundingToasts from './components/marketing/FundingToasts';
import ExitIntentModal from './components/marketing/ExitIntentModal';
import StickyCta from './components/marketing/StickyCta';
import { captureUtm, track } from './lib/track';

export default function App() {
  const { pathname } = useLocation();

  // Capture UTM attribution on first load; log SPA route changes.
  useEffect(() => {
    captureUtm();
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    track('route_view', { path: pathname });
  }, [pathname]);

  const marketingSurface = !pathname.startsWith('/apply') && !pathname.startsWith('/status');

  return (
    <div className="relative flex min-h-screen flex-col">
      <div className="fc-guilloche" aria-hidden />
      <div className="fc-grain" aria-hidden />
      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar />
        {marketingSurface && <ResumeBanner />}
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/apply" element={<Apply />} />
            <Route path="/status/:id" element={<Status />} />
            <Route path="/cash-advance/:state" element={<StateLanding />} />
            <Route path="*" element={<Landing />} />
          </Routes>
        </main>
        <Footer />
      </div>
      {marketingSurface && (
        <>
          <FundingToasts />
          <ExitIntentModal />
          <StickyCta />
        </>
      )}
    </div>
  );
}
