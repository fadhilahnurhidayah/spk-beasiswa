import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Sun,
  Moon,
  LogIn,
  UserPlus,
  Scale,
  BarChart3,
  Trophy,
  Users,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useSPK } from '../context/SPKContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Badge, RankBadge } from '../components/ui';

export default function LandingPage() {
  const { data, hasilAHP, hasilTOPSIS } = useSPK();
  const { isDark, toggleTheme } = useTheme();
  const { isAuthenticated } = useAuth();

  const jmlLayak = data.filter(d => d.kategori === 'LAYAK').length;
  const top3 = hasilTOPSIS.hasilUrut.slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="font-bold text-base text-slate-900 dark:text-white block">
                SPK Beasiswa
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                Metode Hybrid AHP–TOPSIS
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Aktifkan Light Mode' : 'Aktifkan Dark Mode'}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition"
              >
                <span>Buka Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Daftar</span>
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-600/20 transition"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Masuk Sistem</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800/80 bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-950 dark:to-indigo-950/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-100 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Seleksi Objektif, Transparan & Real-Time</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                Sistem Pendukung Keputusan{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
                  Penerima Beasiswa
                </span>
              </h1>
              <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg leading-relaxed max-w-xl">
                Menggabungkan metode <strong>AHP</strong> untuk pembobotan kriteria yang konsisten dan{' '}
                <strong>TOPSIS</strong> untuk perangkingan kandidat secara adil berdasarkan IPK,
                Penghasilan Orang Tua, Prestasi, dan Jumlah Tanggungan.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-lg shadow-blue-600/25 transition"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Daftar Sebagai Mahasiswa</span>
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold border border-slate-200 dark:border-slate-700 shadow-sm transition"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Masuk ke Aplikasi</span>
                </Link>
              </div>
            </div>

            {/* Right Card: Transparansi Top 3 */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-amber-500" />
                    <span>Transparansi Peringkat Teratas</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Hasil sementara perhitungan Hybrid AHP–TOPSIS
                  </p>
                </div>
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold">
                  CR = {hasilAHP.CR.toFixed(4)}
                </span>
              </div>

              <div className="space-y-3">
                {top3.map((h, idx) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <RankBadge rank={idx + 1} />
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                          {h.nama}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          IPK {h.ipk.toFixed(2)} • Prestasi {h.prestasi}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono font-bold text-sm text-blue-600 dark:text-blue-400">
                        V = {h.v.toFixed(4)}
                      </p>
                      <Badge kategori={h.kategori} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Statistik Publik */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
                <Users className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{data.length}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Total Pendaftar Terdaftar</p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{jmlLayak}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Kategori Layak Beasiswa</p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                <Scale className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">4 Kriteria</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Pembobotan Konsisten (AHP)</p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="w-9 h-9 rounded-lg bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-3">
                <BarChart3 className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">2 Metode</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Hybrid AHP + TOPSIS</p>
            </div>
          </div>
        </section>

        {/* Cara Kerja Singkat */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Bagaimana Sistem Bekerja?
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Proses seleksi dilakukan dalam 3 tahap terstruktur untuk menjamin keadilan dan transparansi
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white text-sm font-bold mb-4">
                1
              </span>
              <h3 className="font-bold text-slate-900 dark:text-white mb-2">Pendaftaran Mahasiswa</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Mahasiswa mendaftar akun dan melengkapi data kriteria (IPK, Penghasilan Orang Tua, Prestasi, dan Jumlah Tanggungan).
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-indigo-600 text-white text-sm font-bold mb-4">
                2
              </span>
              <h3 className="font-bold text-slate-900 dark:text-white mb-2">Pembobotan AHP</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Panitia menyusun matriks perbandingan berpasangan skala Saaty dengan uji konsistensi (CR &lt; 0,10).
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-600 text-white text-sm font-bold mb-4">
                3
              </span>
              <h3 className="font-bold text-slate-900 dark:text-white mb-2">Perangkingan TOPSIS</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Sistem menghitung kedekatan setiap kandidat ke solusi ideal positif & negatif untuk menghasilkan nilai preferensi V dan peringkat final.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-5 text-center text-xs text-slate-500 dark:text-slate-400">
        SPK Beasiswa — Metode Hybrid AHP–TOPSIS • Dataset Kaggle (CC0 Public Domain)
      </footer>
    </div>
  );
}

