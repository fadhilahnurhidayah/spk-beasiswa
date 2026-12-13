import { Award, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { useSPK } from '../context/SPKContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { SectionHeader, Badge, RankBadge, InfoBox } from '../components/ui';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  ResponsiveContainer, CartesianGrid
} from 'recharts';

export default function HasilRanking() {
  const { hasilTOPSIS } = useSPK();
  const { isDark } = useTheme();
  const { user, isMahasiswa } = useAuth();
  const { hasilUrut: topUrut } = hasilTOPSIS;

  const chartData = topUrut.map(t => ({
    name:   t.nama,
    TOPSIS: parseFloat(t.v.toFixed(4)),
    rank:   t.rank,
  }));

  return (
    <div className="p-6 space-y-6">
      <SectionHeader
        title="Hasil Ranking Final"
        sub="Perangkingan akhir seleksi penerima beasiswa menggunakan metode Hybrid AHP–TOPSIS"
      />

      {/* Top 3 highlight */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {topUrut.slice(0, 3).map((h, idx) => {
          const medalColors = ['text-yellow-500', 'text-slate-400', 'text-amber-600'];
          const colors = [
            'border-yellow-400 bg-yellow-50 dark:bg-yellow-950/25 dark:border-yellow-700',
            'border-gray-300 bg-gray-50 dark:bg-slate-800/70 dark:border-slate-600',
            'border-amber-700 bg-amber-50 dark:bg-amber-950/25 dark:border-amber-700',
          ];
          return (
            <div key={h.id} className={`rounded-xl border-2 p-5 ${colors[idx]}`}>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 flex items-center justify-center shadow-sm">
                  <Award className={`w-6 h-6 ${medalColors[idx]}`} />
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-slate-400">Peringkat {idx + 1}</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-slate-100">{h.nama}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="bg-white dark:bg-slate-900 rounded p-2 text-center border border-gray-200 dark:border-slate-700">
                  <p className="text-xs text-gray-400 dark:text-slate-500">IPK</p>
                  <p className="font-bold text-blue-700 dark:text-blue-400">{h.ipk}</p>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded p-2 text-center border border-gray-200 dark:border-slate-700">
                  <p className="text-xs text-gray-400 dark:text-slate-500">Penghasilan</p>
                  <p className="font-bold text-orange-600 dark:text-orange-400">Rp{h.penghasilan}jt</p>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded p-2 text-center border border-gray-200 dark:border-slate-700">
                  <p className="text-xs text-gray-400 dark:text-slate-500">Prestasi</p>
                  <p className="font-bold text-green-700 dark:text-emerald-400">{h.prestasi}</p>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded p-2 text-center border border-gray-200 dark:border-slate-700">
                  <p className="text-xs text-gray-400 dark:text-slate-500">Tanggungan</p>
                  <p className="font-bold text-purple-700 dark:text-purple-400">{h.tanggungan}</p>
                </div>
              </div>
              <div className="mt-3 text-center">
                <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">Nilai V (TOPSIS)</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{h.v.toFixed(4)}</p>
                <div className="mt-2"><Badge kategori={h.kategori} /></div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart nilai preferensi V */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-4">
          Grafik Nilai Preferensi TOPSIS ({topUrut.length} Kandidat)
        </h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} margin={{ bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#f0f0f0'} />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#4b5563' }} angle={-30} textAnchor="end" height={50} />
            <YAxis domain={[0, 1]} tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#4b5563' }} />
            <Tooltip
              formatter={(v) => [v.toFixed(4), 'Nilai V (TOPSIS)']}
              contentStyle={isDark ? { backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' } : undefined}
            />
            <Legend />
            <Bar dataKey="TOPSIS" name="Nilai V (TOPSIS)" fill="#3b82f6" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tabel lengkap semua alternatif */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-3">
          Tabel Ranking Lengkap ({topUrut.length} Alternatif)
        </h3>
        <div className="overflow-auto">
          <table className="min-w-full text-sm border dark:border-slate-700 rounded-lg">
            <thead className="bg-gray-50 dark:bg-slate-800 sticky top-0">
              <tr>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center border-r">Rank</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-left">Nama</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">IPK</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Penghasilan</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Prestasi</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Tanggungan</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-300">V (TOPSIS)</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Kategori</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Rekomendasi</th>
              </tr>
            </thead>
            <tbody>
              {topUrut.map((h, i) => {
                const isSelf = isMahasiswa && (h.id === user?.mahasiswaId || h.nama.toLowerCase() === user?.nama?.toLowerCase());
                const rekomendasi =
                  h.rank <= 7  ? { label: 'Disarankan',       Icon: CheckCircle2,  cls: 'text-green-700 dark:text-emerald-400' } :
                  h.rank <= 13 ? { label: 'Dipertimbangkan', Icon: AlertTriangle, cls: 'text-amber-700 dark:text-amber-400' } :
                                 { label: 'Tidak Disarankan', Icon: XCircle,       cls: 'text-red-600 dark:text-red-400' };
                const RecIcon = rekomendasi.Icon;
                return (
                  <tr
                    key={h.id}
                    className={`${
                      isSelf
                        ? 'bg-blue-50/90 dark:bg-blue-950/40 ring-1 ring-inset ring-blue-400/60'
                        : i % 2 === 0
                          ? 'bg-white dark:bg-slate-900'
                          : 'bg-gray-50 dark:bg-slate-800/40'
                    } ${h.rank <= 3 ? 'border-l-4 border-l-yellow-400' : ''}`}
                  >
                    <td className="px-3 py-2 border-b border-r dark:border-slate-800 text-center">
                      <RankBadge rank={h.rank} />
                    </td>
                    <td className="px-3 py-2 border-b dark:border-slate-800 font-semibold text-gray-800 dark:text-slate-200">
                      {h.nama}
                      {isSelf && (
                        <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-blue-600 text-white font-bold">
                          Anda
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 border-b dark:border-slate-800 text-center font-mono">{h.ipk}</td>
                    <td className="px-3 py-2 border-b dark:border-slate-800 text-center font-mono">{h.penghasilan}</td>
                    <td className="px-3 py-2 border-b dark:border-slate-800 text-center font-mono">{h.prestasi}</td>
                    <td className="px-3 py-2 border-b dark:border-slate-800 text-center font-mono">{h.tanggungan}</td>
                    <td className="px-3 py-2 border-b dark:border-slate-800 text-center bg-blue-50 dark:bg-blue-950/30 font-bold font-mono text-blue-700 dark:text-blue-400">
                      {h.v.toFixed(4)}
                    </td>
                    <td className="px-3 py-2 border-b dark:border-slate-800 text-center">
                      <Badge kategori={h.kategori} />
                    </td>
                    <td className={`px-3 py-2 border-b dark:border-slate-800 text-xs font-semibold ${rekomendasi.cls}`}>
                      <span className="inline-flex items-center gap-1">
                        <RecIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>{rekomendasi.label}</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-400 dark:text-slate-500 mt-2">
          Rank 1–7: Disarankan | 8–13: Dipertimbangkan | 14+: Tidak Disarankan
        </p>
      </div>

      <InfoBox title="Analisis Pembahasan">
        <ul className="text-xs space-y-1 list-disc ml-4">
          <li><strong>{topUrut[0]?.nama}</strong> (Rank 1) unggul karena kombinasi IPK tinggi, penghasilan rendah, prestasi tinggi, dan tanggungan besar.</li>
          <li>TOPSIS mempertimbangkan jarak ke dua solusi ideal (A⁺ dan A⁻), sehingga kandidat yang seimbang di semua kriteria unggul dibanding yang ekstrem di satu kriteria saja.</li>
          <li>Hasil konsisten dengan kategori dataset: seluruh kandidat berstatus &quot;LAYAK&quot; menempati peringkat atas TOPSIS.</li>
        </ul>
      </InfoBox>
    </div>
  );
}
