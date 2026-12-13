import { useSPK } from '../context/SPKContext';
import { SectionHeader, InfoBox, Badge, RankBadge } from '../components/ui';

const LABEL = ['IPK (C1)', 'Penghasilan (C2)', 'Prestasi (C3)', 'Tanggungan (C4)'];

export default function PageTOPSIS() {
  const { kriteriaList: kriteria, hasilAHP, hasilTOPSIS } = useSPK();
  const {
    matriksX, matriksR, matriksY,
    idealPositif, idealNegatif,
    hasil, hasilUrut, bobot
  } = hasilTOPSIS;

  return (
    <div className="p-6 space-y-6">
      <SectionHeader
        title="Perangkingan — TOPSIS"
        sub="Technique for Order Preference by Similarity to Ideal Solution (Hwang & Yoon, 1981)"
      />

      <InfoBox title="Alur TOPSIS (5 Langkah)">
        <ol className="list-decimal ml-5 space-y-1 text-xs">
          <li><strong>Normalisasi Euclidean</strong>: r_ij = x_ij / √(Σ x_ij²)</li>
          <li><strong>Normalisasi Terbobot</strong>: y_ij = w_j × r_ij</li>
          <li><strong>Solusi Ideal</strong>: A⁺ (terbaik), A⁻ (terburuk) per jenis benefit/cost</li>
          <li><strong>Jarak Euclidean</strong>: D⁺ (ke A⁺), D⁻ (ke A⁻)</li>
          <li><strong>Nilai Preferensi</strong>: V = D⁻ / (D⁺ + D⁻) → ranking dari terbesar</li>
        </ol>
      </InfoBox>

      {/* Bobot dari AHP */}
      <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/70 rounded-xl p-4">
        <p className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-2">Bobot dari AHP (CR = {hasilAHP.CR.toFixed(4)} ✓)</p>
        <div className="flex gap-4 flex-wrap">
          {LABEL.map((l, i) => (
            <div key={i} className="bg-white dark:bg-slate-900 rounded-lg px-3 py-2 border border-gray-200 dark:border-slate-700 text-center">
              <p className="text-xs text-gray-500 dark:text-slate-400">{l}</p>
              <p className="font-bold text-blue-700 dark:text-blue-400">{bobot[i].toFixed(4)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Langkah 1: Matriks ternormalisasi R */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-1">Langkah 1 & 2 — Matriks Ternormalisasi (R) & Terbobot (Y)</h3>
        <p className="text-xs text-gray-500 dark:text-slate-400 mb-3">r_ij = x_ij / √(Σx²_j) &nbsp;→&nbsp; y_ij = w_j × r_ij</p>
        <div className="overflow-auto max-h-96">
          <table className="min-w-full text-xs">
            <thead className="bg-gray-50 dark:bg-slate-800 sticky top-0">
              <tr>
                <th className="px-2 py-2 border-b border-r dark:border-slate-700 text-left">Nama</th>
                {LABEL.map((l, j) => (
                  <th key={j} colSpan={2} className="px-2 py-2 border-b text-center border-l dark:border-slate-700 text-gray-600 dark:text-slate-300">
                    {l}
                  </th>
                ))}
              </tr>
              <tr className="bg-gray-100 dark:bg-slate-800/80">
                <th className="px-2 py-1 border-b border-r dark:border-slate-700"></th>
                {LABEL.map((_, j) => (
                  <>
                    <th key={`r${j}`} className="px-2 py-1 border-b border-l dark:border-slate-700 text-center text-gray-500 dark:text-slate-400">R (norm)</th>
                    <th key={`y${j}`} className="px-2 py-1 border-b dark:border-slate-700 text-center text-blue-600 dark:text-blue-400">Y (terbobot)</th>
                  </>
                ))}
              </tr>
            </thead>
            <tbody>
              {hasil.map((h, i) => (
                <tr key={h.id} className={i % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-gray-50 dark:bg-slate-800/40'}>
                  <td className="px-2 py-1.5 border-b border-r dark:border-slate-800 font-medium text-gray-800 dark:text-slate-200">{h.nama}</td>
                  {matriksR[i].map((r, j) => (
                    <>
                      <td key={`r${j}`} className="px-2 py-1.5 border-b border-l dark:border-slate-800 text-center font-mono text-gray-600 dark:text-slate-400">
                        {r.toFixed(4)}
                      </td>
                      <td key={`y${j}`} className="px-2 py-1.5 border-b dark:border-slate-800 text-center font-mono text-blue-700 dark:text-blue-400">
                        {matriksY[i][j].toFixed(4)}
                      </td>
                    </>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Langkah 3: Solusi Ideal */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-3">Langkah 3 — Solusi Ideal A⁺ & A⁻</h3>
        <div className="overflow-auto">
          <table className="min-w-full text-sm border dark:border-slate-700 rounded-lg">
            <thead className="bg-gray-50 dark:bg-slate-800">
              <tr>
                <th className="px-3 py-2 border-b border-r dark:border-slate-700 text-left">Solusi</th>
                {LABEL.map((l, j) => (
                  <th key={j} className="px-3 py-2 border-b dark:border-slate-700 text-center">
                    {l}
                    <span className={`ml-1 text-xs ${kriteria[j].jenis === 'benefit' ? 'text-green-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      ({kriteria[j].jenis})
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="bg-green-50 dark:bg-emerald-950/40">
                <td className="px-3 py-2 border-b border-r dark:border-slate-700 font-bold text-green-800 dark:text-emerald-300">A⁺ (Ideal Positif)</td>
                {idealPositif.map((v, j) => (
                  <td key={j} className="px-3 py-2 border-b dark:border-slate-700 text-center font-mono font-bold text-green-700 dark:text-emerald-400">{v.toFixed(4)}</td>
                ))}
              </tr>
              <tr className="bg-red-50 dark:bg-red-950/40">
                <td className="px-3 py-2 border-r dark:border-slate-700 font-bold text-red-800 dark:text-red-300">A⁻ (Ideal Negatif)</td>
                {idealNegatif.map((v, j) => (
                  <td key={j} className="text-center font-mono font-bold text-red-700 dark:text-red-400 px-3 py-2">{v.toFixed(4)}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-gray-600 dark:text-slate-300">
          <div className="bg-green-50 dark:bg-emerald-950/40 border border-green-200 dark:border-emerald-800 rounded p-2">
            <strong className="text-green-700 dark:text-emerald-400">Benefit (IPK, Prestasi, Tanggungan):</strong> A⁺ = MAX, A⁻ = MIN
          </div>
          <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded p-2">
            <strong className="text-red-700 dark:text-red-400">Cost (Penghasilan):</strong> A⁺ = MIN, A⁻ = MAX
          </div>
        </div>
      </div>

      {/* Langkah 4 & 5: Jarak & Nilai V */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-1">Langkah 4 & 5 — Jarak & Nilai Preferensi</h3>
        <p className="text-xs text-gray-500 dark:text-slate-400 mb-3">
          D⁺ = √Σ(y_ij − A⁺_j)² &nbsp;|&nbsp; D⁻ = √Σ(y_ij − A⁻_j)² &nbsp;|&nbsp; V = D⁻ / (D⁺ + D⁻)
        </p>
        <div className="overflow-auto">
          <table className="min-w-full text-sm border dark:border-slate-700 rounded-lg">
            <thead className="bg-gray-50 dark:bg-slate-800 sticky top-0">
              <tr>
                <th className="px-3 py-2 border-b border-r dark:border-slate-700 text-left">Rank</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-left">Nama</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">D⁺</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">D⁻</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-300">Nilai V</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Kategori Dataset</th>
              </tr>
            </thead>
            <tbody>
              {hasilUrut.map((h, i) => (
                <tr key={h.id} className={`${i % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-gray-50 dark:bg-slate-800/40'} ${h.rank <= 3 ? 'border-l-4 border-l-yellow-400' : ''}`}>
                  <td className="px-3 py-2 border-b border-r dark:border-slate-800 text-center">
                    <RankBadge rank={h.rank} />
                  </td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 font-medium text-gray-800 dark:text-slate-200">{h.nama}</td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center font-mono text-red-600 dark:text-red-400">{h.dp.toFixed(4)}</td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center font-mono text-green-600 dark:text-emerald-400">{h.dm.toFixed(4)}</td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center bg-blue-50 dark:bg-blue-950/30">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 dark:bg-slate-700 rounded-full h-2">
                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${h.v * 100}%` }} />
                      </div>
                      <span className="font-mono font-bold text-blue-700 dark:text-blue-400 text-xs w-14 text-right">{h.v.toFixed(4)}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">
                    <Badge kategori={h.kategori} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
