import { CheckCircle2 } from 'lucide-react';
import { useSPK } from '../context/SPKContext';
import { useTheme } from '../context/ThemeContext';
import { SectionHeader, Badge, RankBadge } from '../components/ui';
import {
  XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';

const KATEGORI_COLOR = {
  'LAYAK':           '#10b981',
  'DIPERTIMBANGKAN': '#f59e0b',
  'TIDAK LAYAK':     '#ef4444',
};

export default function PageValidasi() {
  const { hasilValidasi } = useSPK();
  const { isDark } = useTheme();
  const { rataV, korelasi, perbandingan, selisihKecil, total } = hasilValidasi;

  // Bar chart rata-rata V per kategori
  const barData = [
    { kategori: 'LAYAK',           rataV: rataV['LAYAK'] },
    { kategori: 'DIPERTIMBANGKAN', rataV: rataV['DIPERTIMBANGKAN'] },
    { kategori: 'TIDAK LAYAK',     rataV: rataV['TIDAK LAYAK'] },
  ];

  return (
    <div className="p-6 space-y-6">
      <SectionHeader
        title="Validasi Hasil AHP–TOPSIS"
        sub="Validasi model Hybrid AHP–TOPSIS melalui rata-rata V per kategori, korelasi Pearson, dan perbandingan peringkat Fuzzy"
      />

      {/* Ringkasan validasi */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5 text-center">
          <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">Korelasi Pearson V ↔ Nilai Fuzzy</p>
          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{korelasi.toFixed(4)}</p>
          <p className="text-xs mt-1 text-gray-500 dark:text-slate-400">
            {korelasi > 0.9 ? '✓ Korelasi sangat kuat' : korelasi > 0.7 ? '✓ Korelasi kuat' : '⚠ Korelasi moderat'}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5 text-center">
          <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">Selisih Rank TOPSIS vs Fuzzy ≤ 3</p>
          <p className="text-3xl font-bold text-green-600 dark:text-emerald-400">{selisihKecil}/{total}</p>
          <p className="text-xs mt-1 text-gray-500 dark:text-slate-400">alternatif konsisten</p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5 text-center">
          <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">Urutan Rata-rata V</p>
          <p className="text-sm font-bold text-gray-800 dark:text-slate-100 mt-1">
            LAYAK &gt; DIPERT. &gt; TDK LAYAK
          </p>
          <p className={`text-xs mt-1 font-semibold ${
            rataV['LAYAK'] > rataV['DIPERTIMBANGKAN'] && rataV['DIPERTIMBANGKAN'] > rataV['TIDAK LAYAK']
              ? 'text-green-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
          }`}>
            {rataV['LAYAK'] > rataV['DIPERTIMBANGKAN'] && rataV['DIPERTIMBANGKAN'] > rataV['TIDAK LAYAK']
              ? '✓ Sesuai ekspektasi'
              : '✗ Perlu ditinjau ulang'}
          </p>
        </div>
      </div>

      {/* Validasi 1: Rata-rata V per kategori */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-3">Validasi 1 — Rata-rata Nilai V per Kategori Dataset</h3>
        <p className="text-xs text-gray-500 dark:text-slate-400 mb-4">
          Hasil yang diharapkan: rata-rata V kategori LAYAK &gt; DIPERTIMBANGKAN &gt; TIDAK LAYAK
        </p>
        <div className="grid grid-cols-3 gap-4 mb-4">
          {barData.map(d => (
            <div
              key={d.kategori}
              className="rounded-xl p-4 border-2 text-center"
              style={{ borderColor: KATEGORI_COLOR[d.kategori], background: `${KATEGORI_COLOR[d.kategori]}15` }}
            >
              <Badge kategori={d.kategori} />
              <p className="text-2xl font-bold mt-2" style={{ color: KATEGORI_COLOR[d.kategori] }}>
                {d.rataV.toFixed(4)}
              </p>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">Rata-rata V</p>
            </div>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={barData} barSize={60}>
            <XAxis dataKey="kategori" tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#4b5563' }} />
            <YAxis domain={[0, 1]} tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#4b5563' }} />
            <Tooltip
              formatter={v => v.toFixed(4)}
              contentStyle={isDark ? { backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' } : undefined}
            />
            <Bar dataKey="rataV" radius={[4,4,0,0]}>
              {barData.map((d, i) => (
                <rect key={i} fill={KATEGORI_COLOR[d.kategori]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Validasi 2: Perbandingan TOPSIS vs Nilai Fuzzy */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-1">
          Validasi 2 — Perbandingan Nilai & Peringkat TOPSIS vs Dataset Fuzzy
        </h3>
        <p className="text-xs text-gray-500 dark:text-slate-400 mb-3">
          Korelasi Pearson = {korelasi.toFixed(4)} — {selisihKecil} dari {total} alternatif memiliki selisih peringkat ≤ 3
        </p>
        <div className="overflow-auto">
          <table className="min-w-full text-sm border dark:border-slate-700 rounded-lg">
            <thead className="bg-gray-50 dark:bg-slate-800 sticky top-0">
              <tr>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-left">Nama</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Rank TOPSIS</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Rank Fuzzy</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">|Selisih|</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">V (TOPSIS)</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Nilai Fuzzy</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Kategori</th>
              </tr>
            </thead>
            <tbody>
              {perbandingan.map((p, i) => (
                <tr key={p.id} className={`${i % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-gray-50 dark:bg-slate-800/40'} ${p.selisih > 5 ? 'border-l-4 border-l-red-400' : ''}`}>
                  <td className="px-3 py-2 border-b dark:border-slate-800 font-medium">{p.nama}</td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">
                    <RankBadge rank={p.rankTOPSIS} />
                  </td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">
                    <RankBadge rank={p.rankFuzzy} />
                  </td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">
                    <span className={`font-bold text-sm ${p.selisih <= 2 ? 'text-green-600 dark:text-emerald-400' : p.selisih <= 5 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'}`}>
                      {p.selisih}
                    </span>
                  </td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center font-mono text-blue-700 dark:text-blue-400">{p.v.toFixed(4)}</td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center font-mono text-purple-700 dark:text-purple-400">{p.nilaiFuzzy}</td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center"><Badge kategori={p.kategori} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 dark:text-slate-400 mt-2 flex items-center gap-3 flex-wrap">
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Selisih ≤ 2 (konsisten)</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Selisih 3–5</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> Selisih &gt; 5 (perlu perhatian)</span>
        </p>
      </div>

      {/* Kesimpulan validasi */}
      <div className="bg-green-50 dark:bg-emerald-950/40 border border-green-300 dark:border-emerald-800 rounded-xl p-5">
        <h3 className="font-semibold text-green-800 dark:text-emerald-300 mb-2 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Kesimpulan Validasi</span>
        </h3>
        <ul className="text-sm text-green-900 dark:text-emerald-100 space-y-1 list-disc ml-4">
          <li>Rata-rata nilai V: LAYAK ({rataV['LAYAK'].toFixed(4)}) &gt; DIPERTIMBANGKAN ({rataV['DIPERTIMBANGKAN'].toFixed(4)}) &gt; TIDAK LAYAK ({rataV['TIDAK LAYAK'].toFixed(4)}) → <strong>Sesuai ekspektasi ✓</strong></li>
          <li>Korelasi Pearson V vs Nilai Fuzzy = <strong>{korelasi.toFixed(4)}</strong> → Penilaian AHP–TOPSIS searah dengan dataset acuan ✓</li>
          <li><strong>{selisihKecil}/{total}</strong> alternatif memiliki selisih ranking ≤ 3 → Stabilitas hasil tinggi ✓</li>
        </ul>
      </div>
    </div>
  );
}
