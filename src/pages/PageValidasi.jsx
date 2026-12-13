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
        title="Cek Hasil Seleksi"
        sub="Bandingkan urutan hasil sistem dengan nilai dan kategori yang tersedia pada data acuan."
      />

      {/* Ringkasan validasi */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5 text-center">
          <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">Keterkaitan nilai hasil dan nilai acuan</p>
          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{korelasi.toFixed(4)}</p>
          <p className="text-xs mt-1 text-gray-500 dark:text-slate-400">
            {korelasi > 0.9 ? 'Hubungan sangat searah' : korelasi > 0.7 ? 'Hubungan cukup searah' : 'Hubungan tidak terlalu searah'}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5 text-center">
          <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">Jumlah urutan yang berjarak maksimal 3 posisi</p>
          <p className="text-3xl font-bold text-green-600 dark:text-emerald-400">{selisihKecil}/{total}</p>
          <p className="text-xs mt-1 text-gray-500 dark:text-slate-400">alternatif konsisten</p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5 text-center">
          <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">Perbandingan rata-rata per kategori</p>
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

      {/* Perbandingan rata-rata per kategori */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-3">Rata-rata Nilai Hasil per Kategori Data</h3>
        <p className="text-xs text-gray-500 dark:text-slate-400 mb-4">
          Bagian ini menunjukkan apakah rata-rata nilai hasil mengikuti urutan kategori yang tercantum pada data.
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

      {/* Compare system order with reference values */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-1">
          Perbandingan Urutan Hasil dengan Data Acuan
        </h3>
        <p className="text-xs text-gray-500 dark:text-slate-400 mb-3">
          Keterkaitan nilai = {korelasi.toFixed(4)} — {selisihKecil} dari {total} data berjarak maksimal 3 posisi
        </p>
        <div className="overflow-auto">
          <table className="min-w-full text-sm border dark:border-slate-700 rounded-lg">
            <thead className="bg-gray-50 dark:bg-slate-800 sticky top-0">
              <tr>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-left">Nama</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Urutan Sistem</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Urutan Data Acuan</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">|Selisih|</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Nilai Hasil</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Nilai Acuan</th>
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

      {/* Interpretation notes */}
      <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 rounded-xl p-5">
        <h3 className="font-semibold text-amber-900 dark:text-amber-300 mb-2 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Cara Membaca Perbandingan</span>
        </h3>
        <ul className="text-sm text-amber-950 dark:text-amber-100 space-y-1 list-disc ml-4">
          <li>Rata-rata per kategori hanya merangkum pola pada data yang tersedia; label kategori bukan keputusan baru dari sistem.</li>
          <li>Nilai keterkaitan {korelasi.toFixed(4)} menunjukkan seberapa searah dua kolom angka, bukan persentase akurasi.</li>
          <li><strong>{selisihKecil}/{total}</strong> data berjarak maksimal 3 urutan. Ini perbandingan dua urutan, bukan ukuran “stabilitas” atau jaminan penerimaan.</li>
          <li>Panitia tetap perlu memeriksa data, bukti pendaftar, kriteria, dan kuota sebelum menetapkan penerima.</li>
        </ul>
      </div>
    </div>
  );
}
