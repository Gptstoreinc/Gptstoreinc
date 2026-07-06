import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Landing from './pages/Landing';
import Apply from './pages/Apply';
import Status from './pages/Status';

export default function App() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <div className="fc-guilloche" aria-hidden />
      <div className="fc-grain" aria-hidden />
      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/apply" element={<Apply />} />
            <Route path="/status/:id" element={<Status />} />
            <Route path="*" element={<Landing />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </div>
  );
}
