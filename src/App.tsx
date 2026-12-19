import { useEffect } from 'react';
import {
  HashRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ChampionListPage } from './pages/ChampionListPage';
import { ChampionDetailPage } from './pages/ChampionDetailPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { UniverseListPage } from './pages/UniverseListPage';
import { UniverseDetailPage } from './pages/UniverseDetailPage';
import { AdminPage } from './pages/AdminPage';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

export function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col bg-[#0a1428]">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<ChampionListPage />} />
            <Route path="/champions/:slug" element={<ChampionDetailPage />} />
            <Route path="/collections" element={<CollectionsPage />} />
            <Route path="/universe" element={<UniverseListPage />} />
            <Route path="/universe/:slug" element={<UniverseDetailPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </HashRouter>
  );
}

export default App;
