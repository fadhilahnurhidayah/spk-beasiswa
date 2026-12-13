import { useEffect, useState } from 'react';
import { useSPK } from '../context/SPKContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { StatCard, Badge, RankBadge } from '../components/ui';
import { Trophy, UserCheck } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

export default function Dashboard() {
  const {
    data: dataset,
    hasilTOPSIS,
    hasilAHP,
    hasilValidasi,
    targetPenerima,
    tambahMahasiswa,
    updateMahasiswa,
  } = useSPK();
  const { isDark } = useTheme();
  const { user, isMahasiswa, updateMahasiswaId } = useAuth();
  const { hasilUrut } = hasilTOPSIS;
  const top5 = hasilUrut.slice(0, 5);

  const myData = isMahasiswa
    ? dataset.find(d => d.id === user?.mahasiswaId || d.nama.toLowerCase() === user?.nama?.toLowerCase())
    : null;

  const myResult = isMahasiswa
    ? hasilUrut.find(h => h.id === user?.mahasiswaId || h.nama.toLowerCase() === user?.nama?.toLowerCase())
    : null;

  const [criteriaForm, setCriteriaForm] = useState({
    ipk: '',
    penghasilan: '',
    prestasi: '',
    tanggungan: '',
  });
  const [criteriaMsg, setCriteriaMsg] = useState(null);

  useEffect(() => {
    if (myData) {
      setCriteriaForm({
        ipk: String(myData.ipk),
        penghasilan: String(myData.penghasilan),
        prestasi: String(myData.prestasi),
        tanggungan: String(myData.tanggungan),
      });
    }
  }, [myData?.id]);

  const handleCriteriaSubmit = (e) => {
    e.preventDefault();
    const values = {
      ipk: Number(criteriaForm.ipk),
      penghasilan: Number(criteriaForm.penghasilan),
      prestasi: Number(criteriaForm.prestasi),
      tanggungan: Number(criteriaForm.tanggungan),
    };

    if (
      !Number.isFinite(values.ipk) || values.ipk < 0 || values.ipk > 4 ||
      !Number.isFinite(values.penghasilan) || values.penghasilan < 0.1 ||
      !Number.isFinite(values.prestasi) || values.prestasi < 0 || values.prestasi > 100 ||
      !Number.isInteger(values.tanggungan) || values.tanggungan < 1
    ) {
      setCriteriaMsg({ type: 'err', text: 'Periksa nilai IPK, penghasilan, prestasi, dan tanggungan.' });
      return;
    }

    const kategori =
      values.ipk >= 3.5 && values.penghasilan <= 4
        ? 'LAYAK'
        : values.ipk >= 3.0
          ? 'DIPERTIMBANGKAN'
          : 'TIDAK LAYAK';

    if (myData) {
      updateMahasiswa(myData.id, {
        nama: user?.nama || myData.nama,
        ...values,
        nilaiFuzzy: myData.nilaiFuzzy || 0,
        kategori,
      });
      setCriteriaMsg({ type: 'ok', text: 'Data kriteria berhasil diperbarui.' });
    } else {
      const newId = tambahMahasiswa({
        nama: user?.nama || 'Mahasiswa',
        ...values,
        nilaiFuzzy: 0,
        kategori,
      });
      updateMahasiswaId(newId);
      setCriteriaMsg({ type: 'ok', text: 'Data kriteria berhasil disimpan.' });
    }
  };

  // Statistik dataset
  const jmlLayak  = dataset.filter(d => d.kategori === 'LAYAK').length;
  const jmlDipert = dataset.filter(d => d.kategori === 'DIPERTIMBANGKAN').length;
  const jmlTidak  = dataset.filter(d => d.kategori === 'TIDAK LAYAK').length;

  const pieData = [
    { name: 'Layak',           value: jmlLayak,  color: '#10b981' },
    { name: 'Dipertimbangkan', value: jmlDipert, color: '#f59e0b' },
    { name: 'Tidak Layak',     value: jmlTidak,  color: '#ef4444' },
  ];

  const barData = top5.map(h => ({
    name:  h.nama,
    'Nilai V': parseFloat(h.v.toFixed(4)),
  }));

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-slate-100">
          {isMahasiswa ? `Dashboard Mahasiswa — ${user?.nama}` : 'Dashboard SPK Beasiswa'}
        </h1>
        <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">
          {isMahasiswa
            ? 'Informasi status dan peringkat seleksi penerima beasiswa'
            : 'Sistem Pendukung Keputusan Seleksi Penerima Beasiswa'}
        </p>
      </div>

      {isMahasiswa && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="mb-4">
            <h2 className="font-semibold text-slate-800 dark:text-slate-100">
              {myData ? 'Edit Data Pengajuan Beasiswa' : 'Lengkapi Data Pengajuan Beasiswa'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Isi kriteria berikut setelah login untuk mengikuti proses perankingan.
            </p>
          </div>

          {criteriaMsg && (
            <div className={`mb-4 p-3 rounded-lg text-sm border ${
              criteriaMsg.type === 'ok'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300'
                : 'bg-red-50 border-red-300 text-red-800 dark:bg-red-950/50 dark:border-red-800 dark:text-red-300'
            }`}>
              {criteriaMsg.text}
            </div>
          )}

          <form onSubmit={handleCriteriaSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">IPK (0–4)</label>
              <input type="number" step="0.01" min="0" max="4" required value={criteriaForm.ipk}
                onChange={e => setCriteriaForm(prev => ({ ...prev, ipk: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Penghasilan (Juta)</label>
              <input type="number" step="0.1" min="0.1" required value={criteriaForm.penghasilan}
                onChange={e => setCriteriaForm(prev => ({ ...prev, penghasilan: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Prestasi (0–100)</label>
              <input type="number" min="0" max="100" required value={criteriaForm.prestasi}
                onChange={e => setCriteriaForm(prev => ({ ...prev, prestasi: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Tanggungan</label>
              <input type="number" min="1" required value={criteriaForm.tanggungan}
                onChange={e => setCriteriaForm(prev => ({ ...prev, tanggungan: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
            </div>
            <div className="flex items-end">
              <button type="submit" className="w-full px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition">
                {myData ? 'Simpan Perubahan' : 'Simpan Data'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Ringkasan Pribadi Mahasiswa */}
      {isMahasiswa && myResult && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-800/70 rounded-xl p-5">
          <p className="text-xs text-blue-700 dark:text-blue-300 font-semibold uppercase tracking-wide mb-3 flex items-center gap-1.5">
            <UserCheck className="w-4 h-4" />
            <span>Status Seleksi Beasiswa Anda</span>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="bg-white dark:bg-slate-900 rounded-lg p-3 border border-gray-200 dark:border-slate-700">
              <p className="text-xs text-gray-500 dark:text-slate-400">Peringkat Anda</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">#{myResult.rank} <span className="text-xs font-normal text-gray-400">/ {dataset.length}</span></p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-lg p-3 border border-gray-200 dark:border-slate-700">
              <p className="text-xs text-gray-500 dark:text-slate-400">Nilai Preferensi (V)</p>
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 font-mono">{myResult.v.toFixed(4)}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-lg p-3 border border-gray-200 dark:border-slate-700">
              <p className="text-xs text-gray-500 dark:text-slate-400">IPK / Prestasi</p>
              <p className="text-base font-bold text-gray-800 dark:text-slate-100 mt-1">{myResult.ipk.toFixed(2)} / {myResult.prestasi}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-lg p-3 border border-gray-200 dark:border-slate-700">
              <p className="text-xs text-gray-500 dark:text-slate-400">Penghasilan / Tanggungan</p>
              <p className="text-base font-bold text-gray-800 dark:text-slate-100 mt-1">Rp{myResult.penghasilan}jt / {myResult.tanggungan}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-lg p-3 border border-gray-200 dark:border-slate-700 flex flex-col justify-center">
              <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">Status terhadap target ({targetPenerima} orang)</p>
              <span className={`inline-flex w-fit px-2 py-1 rounded-full text-xs font-semibold ${myResult.rank <= targetPenerima
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'}`}>
                {myResult.rank <= targetPenerima ? 'Masuk target usulan' : 'Cadangan'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Stat cards */}
      <div className={`grid grid-cols-2 ${isMahasiswa ? 'md:grid-cols-2' : 'md:grid-cols-3 lg:grid-cols-6'} gap-4`}>
        <StatCard title="Total Mahasiswa" value={dataset.length} sub="alternatif" color="blue" />
        {!isMahasiswa && <>
          <StatCard title="Jumlah Kriteria" value={4} sub="C1–C4" color="indigo" />
          <StatCard title="Bobot IPK" value={hasilAHP.bobot[0].toFixed(4)} sub="Kriteria utama" color="purple" />
          <StatCard title="CR (AHP)" value={hasilAHP.CR.toFixed(4)} sub={hasilAHP.konsisten ? '✓ Konsisten' : '✗ Tidak Konsisten'} color="green" />
          <StatCard title="Peringkat 1" value={hasilUrut[0]?.nama} sub={`V = ${hasilUrut[0]?.v.toFixed(4)}`} color="amber" />
          <StatCard title="Korelasi Fuzzy" value={hasilValidasi.korelasi.toFixed(4)} sub="V vs Fuzzy" color="red" />
        </>}
        {isMahasiswa && <StatCard title="Jumlah Kriteria" value={4} sub="aspek penilaian" color="indigo" />}
      </div>

      {/* Top-ranked provisional candidates based on target quota */}
      <div className="bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-amber-950/30 dark:to-yellow-950/20 border border-amber-200 dark:border-amber-800/60 rounded-xl p-5">
        <p className="text-xs text-amber-700 dark:text-amber-400 font-semibold uppercase tracking-wide mb-2 flex items-center gap-1.5">
          <Trophy className="w-4 h-4" />
          <span>Target Usulan Penerima ({targetPenerima} Orang)</span>
        </p>
        <p className="text-xs text-gray-500 dark:text-slate-400 mb-3">
          Berikut kandidat dengan peringkat tertinggi sesuai jumlah target. Usulan ini bukan keputusan final dan tetap memerlukan verifikasi panitia.
        </p>
        <div className="flex flex-wrap gap-4">
          {hasilUrut.slice(0, targetPenerima).map((h, idx) => (
            <div key={h.id} className="flex items-center gap-3 bg-white dark:bg-slate-900 rounded-lg shadow px-4 py-3 border border-gray-200 dark:border-slate-700">
              <RankBadge rank={idx + 1} />
              <div>
                <p className="font-bold text-gray-800 dark:text-slate-100">{h.nama}</p>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  IPK {h.ipk} | V = {h.v.toFixed(4)}
                </p>
                <Badge kategori={h.kategori} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar chart top 5 */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
          <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-4">{isMahasiswa ? '5 Peringkat Teratas' : 'Top 5 Nilai Preferensi TOPSIS'}</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData}>
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#4b5563' }} />
              <YAxis domain={[0.6, 1]} tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#4b5563' }} />
              <Tooltip
                formatter={v => v.toFixed(4)}
                contentStyle={isDark ? { backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' } : undefined}
              />
              <Bar dataKey="Nilai V" fill="#3b82f6" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart kategori */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
          <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-4">Distribusi Kategori Dataset</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={e => `${e.name} (${e.value})`}>
                {pieData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Legend />
              <Tooltip
                contentStyle={isDark ? { backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' } : undefined}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bobot AHP */}
      {!isMahasiswa && <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-4">Bobot Kriteria (AHP)</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['IPK', 'Penghasilan Ortu', 'Prestasi', 'Jumlah Tanggungan'].map((k, i) => (
            <div key={i} className="text-center bg-gray-50 dark:bg-slate-800/70 rounded-lg p-4 border border-gray-200 dark:border-slate-700">
              <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">C{i+1} — {k}</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{(hasilAHP.bobot[i] * 100).toFixed(2)}%</p>
              <div className="mt-2 bg-gray-200 dark:bg-slate-700 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full"
                  style={{ width: `${hasilAHP.bobot[i] * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>}

    </div>
  );
}
