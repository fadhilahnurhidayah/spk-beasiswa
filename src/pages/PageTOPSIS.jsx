import { useSPK } from '../context/SPKContext';
import { SectionHeader, Badge, RankBadge } from '../components/ui';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

export default function PageTOPSIS() {
  const { hasilTOPSIS, targetPenerima } = useSPK();
  const { hasilUrut } = hasilTOPSIS;

  return (
    <div className="p-6 space-y-6">
      <SectionHeader
        title="Perangkingan Calon Penerima"
        sub="Urutan calon berdasarkan data dan kriteria seleksi"
      />

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="font-semibold text-gray-700 dark:text-slate-200">
            Daftar Peringkat ({hasilUrut.length} calon)
          </h3>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Target: <span className="font-bold text-blue-700 dark:text-blue-400">{targetPenerima} penerima</span>
          </p>
        </div>
        <p className="text-xs text-gray-500 dark:text-slate-400 mb-4">
          Urutan terbaik berada pada nomor peringkat teratas. Status usulan dapat diverifikasi pada menu Hasil.
        </p>
        <div className="overflow-auto">
          <table className="min-w-full text-sm border dark:border-slate-700 rounded-lg">
            <thead className="bg-gray-50 dark:bg-slate-800 sticky top-0">
              <tr>
                <th className="px-3 py-2 border-b border-r dark:border-slate-700 text-center">Peringkat</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-left">Nama Calon</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">IPK</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Penghasilan Ortu</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Prestasi</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Tanggungan</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Kategori</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Status Usulan</th>
              </tr>
            </thead>
            <tbody>
              {hasilUrut.map((h, i) => (
                <tr key={h.id} className={`${i % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-gray-50 dark:bg-slate-800/40'} ${h.rank <= targetPenerima ? 'border-l-4 border-l-emerald-500' : ''}`}>
                  <td className="px-3 py-2 border-b border-r dark:border-slate-800 text-center">
                    <RankBadge rank={h.rank} />
                  </td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 font-medium text-gray-800 dark:text-slate-200">{h.nama}</td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">{h.ipk}</td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">Rp {h.penghasilan} jt</td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">{h.prestasi}</td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">{h.tanggungan}</td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">
                    <Badge kategori={h.kategori} />
                  </td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">
                    {h.rank <= targetPenerima ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Masuk Target
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Belum Masuk
                      </span>
                    )}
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
