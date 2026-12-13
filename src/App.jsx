import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SPKProvider } from './context/SPKContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar        from './components/Navbar';
import LandingPage   from './pages/LandingPage';
import LoginPage     from './pages/LoginPage';
import RegisterPage  from './pages/RegisterPage';
import Dashboard     from './pages/Dashboard';
import DataMahasiswa from './pages/DataMahasiswa';
import PageAHP       from './pages/PageAHP';
import PageTOPSIS    from './pages/PageTOPSIS';
import HasilRanking  from './pages/HasilRanking';
import PageValidasi  from './pages/PageValidasi';
import PageMetode    from './pages/PageMetode';

function ProtectedLayout({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }
  return (
    <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-slate-950 text-gray-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}

function GuestOnly({ children }) {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SPKProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
              <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />

              {/* Shared Authenticated Routes (Admin & Mahasiswa) */}
              <Route path="/dashboard" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
              <Route path="/hasil"     element={<ProtectedLayout><HasilRanking /></ProtectedLayout>} />
              <Route path="/metode"    element={<ProtectedLayout><PageMetode /></ProtectedLayout>} />

              {/* Admin Only Routes */}
              <Route path="/data"     element={<ProtectedLayout adminOnly><DataMahasiswa /></ProtectedLayout>} />
              <Route path="/ahp"      element={<ProtectedLayout adminOnly><PageAHP /></ProtectedLayout>} />
              <Route path="/topsis"   element={<ProtectedLayout adminOnly><PageTOPSIS /></ProtectedLayout>} />
              <Route path="/validasi" element={<ProtectedLayout adminOnly><PageValidasi /></ProtectedLayout>} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </SPKProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
