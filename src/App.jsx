import { Routes, Route, Link } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage.jsx';
import SolutionsPage from './pages/SolutionsPage.jsx';
import ImagesPage from './pages/ImagesPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link to="/" className="text-xl font-semibold text-white">WOV Admin</Link>
          <nav className="flex items-center gap-4 text-sm text-slate-300">
            <Link to="/" className="transition hover:text-white">Dashboard</Link>
            <Link to="/content" className="transition hover:text-white">Content</Link>
            <Link to="/images" className="transition hover:text-white">Images</Link>
            <Link to="/settings" className="transition hover:text-white">Settings</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-10">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/content" element={<SolutionsPage />} />
          <Route path="/images" element={<ImagesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
