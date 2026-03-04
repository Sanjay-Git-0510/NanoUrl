import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import Navbar from './components/Navbar';

function App() {
  return (
    <Router>
      <div style={{ position: 'relative', minHeight: '100vh' }}>
        <div className="grid-bg" />
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <Navbar />
        <main style={{ position: 'relative', zIndex: 1 }}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
          </Routes>
        </main>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#0d1828',
              color: '#e2ecff',
              border: '1px solid #1e3a5f',
              fontFamily: "'Syne', sans-serif",
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#38bdf8', secondary: '#0d1828' } },
            error: { iconTheme: { primary: '#f87171', secondary: '#0d1828' } },
          }}
        />
      </div>
    </Router>
  );
}

export default App;