import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserPlus,
  ArrowLeft,
  Sun,
  Moon,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSPK } from '../context/SPKContext';
import { useTheme } from '../context/ThemeContext';
import { ConfirmDialog } from '../components/ui';

export default function RegisterPage() {
  const { register } = useAuth();
  const { tambahMahasiswa } = useSPK();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [form, setForm] = useState({
    nama: '',
    nim: '',
    email: '',
    password: '',
    ipk: '',
    penghasilan: '',
    prestasi: '',
    tanggungan: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }

    const ipkVal = parseFloat(form.ipk) || 0;
    const penghasilanVal = parseFloat(form.penghasilan) || 1;
    const prestasiVal = parseFloat(form.prestasi) || 0;
    const tanggunganVal = parseInt(form.tanggungan, 10) || 1;

    // Tentukan kategori awal sederhana berdasarkan IPK & penghasilan
    const kategori =
      ipkVal >= 3.5 && penghasilanVal <= 4
        ? 'LAYAK'
        : ipkVal >= 3.0
          ? 'DIPERTIMBANGKAN'
          : 'TIDAK LAYAK';

    setConfirmation({
      title: 'Konfirmasi pendaftaran',
      message: `Data ${form.nama.trim()} akan disimpan dan digunakan dalam proses seleksi. Lanjutkan pendaftaran?`,
      confirmText: 'Ya, daftar',
      onConfirm: () => {
        const mhsId = tambahMahasiswa({
          nama: form.nama.trim(),
          ipk: ipkVal,
          penghasilan: penghasilanVal,
          prestasi: prestasiVal,
          tanggungan: tanggunganVal,
          nilaiFuzzy: 0,
          kategori,
        });

        const res = register({
          nama: form.nama,
          nim: form.nim,
          email: form.email,
          password: form.password,
          mahasiswaId: mhsId,
        });

        if (!res.ok) {
          setError(res.error);
          return;
        }

        navigate('/dashboard');
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between p-4 sm:p-6 transition-colors duration-200">
      {/* Top bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </Link>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Aktifkan Light Mode' : 'Aktifkan Dark Mode'}
          className="p-2 rounded-lg bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 shadow-sm cursor-pointer"
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>
      </div>

      {/* Register Card */}
      <div className="w-full max-w-xl mx-auto my-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-600 text-white flex items-center justify-center mx-auto mb-3 shadow-lg shadow-blue-600/20">
            <img src="/logo.svg" alt="Logo SPK Beasiswa" className="w-9 h-9 object-contain" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Buat Akun Mahasiswa
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Daftar sebagai calon penerima beasiswa untuk melihat status seleksi
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Nama Lengkap *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Budi Santoso"
                value={form.nama}
                onChange={e => setForm({ ...form, nama: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                NIM *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: 2024010099"
                value={form.nim}
                onChange={e => setForm({ ...form, nim: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Email *
              </label>
              <input
                type="email"
                required
                placeholder="nama@mhs.ac.id"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Kata Sandi *
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  placeholder="Minimal 6 karakter"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3 py-2 pr-9 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(prev => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-3">
              Data Kriteria Pengajuan Beasiswa
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  IPK (0–4) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  required
                  placeholder="3.75"
                  value={form.ipk}
                  onChange={e => setForm({ ...form, ipk: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Penghasilan (Jt) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  placeholder="2.5"
                  value={form.penghasilan}
                  onChange={e => setForm({ ...form, penghasilan: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Prestasi (0–100) *
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  placeholder="85"
                  value={form.prestasi}
                  onChange={e => setForm({ ...form, prestasi: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Tanggungan *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="3"
                  value={form.tanggungan}
                  onChange={e => setForm({ ...form, tanggungan: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-md shadow-blue-600/20 transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Daftar & Lihat Status Seleksi</span>
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-5">
          Sudah punya akun?{' '}
          <Link to="/login" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>

      <p className="text-center text-xs text-slate-400 dark:text-slate-500">
        SPK Beasiswa
      </p>
      {confirmation && (
        <ConfirmDialog
          {...confirmation}
          onCancel={() => setConfirmation(null)}
          onConfirm={() => {
            confirmation.onConfirm();
            setConfirmation(null);
          }}
        />
      )}
    </div>
  );
}

