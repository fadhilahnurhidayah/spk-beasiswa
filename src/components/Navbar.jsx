import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Scale,
  BarChart3,
  Trophy,
  CheckCircle2,
  BookOpen,
  GraduationCap,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const ADMIN_NAV = [
  { to: '/dashboard', label: 'Dashboard',      icon: LayoutDashboard },
  { to: '/data',      label: 'Data Mahasiswa', icon: ClipboardList },
  { to: '/ahp',       label: 'AHP',            icon: Scale },
  { to: '/topsis',    label: 'TOPSIS',         icon: BarChart3 },
  { to: '/hasil',     label: 'Hasil Ranking',  icon: Trophy },
  { to: '/validasi',  label: 'Validasi',       icon: CheckCircle2 },
  { to: '/metode',    label: 'Cara Kerja',     icon: BookOpen },
];

const MAHASISWA_NAV = [
  { to: '/dashboard', label: 'Dashboard',     icon: LayoutDashboard },
  { to: '/hasil',     label: 'Hasil Ranking', icon: Trophy },
  { to: '/metode',    label: 'Cara Kerja',    icon: BookOpen },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const { user, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = isAdmin ? ADMIN_NAV : MAHASISWA_NAV;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/dashboard" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-white tracking-tight block">
              SPK Beasiswa
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
              Hybrid AHP–TOPSIS
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 overflow-x-auto">
          {navItems.map(item => {
            const active = pathname === item.to;
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={active ? 2.2 : 1.85} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Aktifkan Light Mode' : 'Aktifkan Dark Mode'}
            title={isDark ? 'Light Mode' : 'Dark Mode'}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {/* User Info */}
          {user && (
            <div className="hidden sm:flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className={`w-6 h-6 rounded-md flex items-center justify-center text-white ${
                isAdmin ? 'bg-blue-600' : 'bg-emerald-600'
              }`}>
                {isAdmin ? <ShieldCheck className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 max-w-[110px] truncate">
                  {user.nama}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">
                  {isAdmin ? 'Panitia / Admin' : 'Mahasiswa'}
                </p>
              </div>
            </div>
          )}

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            title="Keluar"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 border border-transparent hover:border-red-200 dark:hover:border-red-900 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">Keluar</span>
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen(prev => !prev)}
            aria-label="Toggle Menu"
            className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 space-y-1">
          {navItems.map(item => {
            const active = pathname === item.to;
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}

