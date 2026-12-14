import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useSPK } from '../context/SPKContext';
import { SectionHeader, ConfirmDialog } from '../components/ui';

const SAATY_OPTIONS = [
  { label: '9 (Mutlak lebih penting)',  val: 9 },
  { label: '8',                         val: 8 },
  { label: '7 (Sangat lebih penting)',  val: 7 },
  { label: '6',                         val: 6 },
  { label: '5 (Lebih penting)',         val: 5 },
  { label: '4',                         val: 4 },
  { label: '3 (Sedikit lebih penting)', val: 3 },
  { label: '2',                         val: 2 },
  { label: '1 (Sama penting)',          val: 1 },
  { label: '1/2',                       val: 1 / 2 },
  { label: '1/3',                       val: 1 / 3 },
  { label: '1/4',                       val: 1 / 4 },
  { label: '1/5',                       val: 1 / 5 },
  { label: '1/6',                       val: 1 / 6 },
  { label: '1/7',                       val: 1 / 7 },
  { label: '1/8',                       val: 1 / 8 },
  { label: '1/9',                       val: 1 / 9 },
];

function fmt(val) {
  if (Math.abs(val - 1) < 0.0001) return '1';
  if (val > 1) return Number.isInteger(Math.round(val * 100) / 100) ? String(Math.round(val)) : val.toFixed(2);
  const inv = Math.round(1 / val);
  if (Math.abs(val - 1 / inv) < 0.001) return `1/${inv}`;
  return val.toFixed(4);
}

export default function PageAHP() {
  const [confirmation, setConfirmation] = useState(null);
  const {
    kriteriaList,
    hasilAHP,
    updateMatriksAHP,
    toggleJenisKriteria,
    resetAHP,
  } = useSPK();

  const { matriks, bobot, konsisten } = hasilAHP;
  const labelKriteria = kriteriaList.map(k => `${k.nama} (${k.kode})`);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <SectionHeader
          title="Pembobotan Kriteria"
          sub="Ubah matriks perbandingan atau jenis kriteria untuk analisis sensitivitas secara real-time"
        />
        <button
          onClick={() => setConfirmation({
            title: 'Reset pengaturan kriteria?',
            message: 'Matriks perbandingan dan jenis kriteria akan dikembalikan ke pengaturan awal. Lanjutkan?',
            confirmText: 'Ya, reset',
            onConfirm: resetAHP,
          })}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-800 hover:bg-gray-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border dark:border-slate-700 text-white text-xs font-semibold rounded-lg shadow transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset ke Default</span>
        </button>
      </div>

      {/* Pengaturan Jenis Kriteria (Benefit / Cost) */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-1">Pengaturan Jenis Kriteria</h3>
        <p className="text-xs text-gray-500 dark:text-slate-400 mb-3">
          Klik tombol jenis untuk menukar antara <strong>Benefit</strong> (makin tinggi makin baik) dan <strong>Cost</strong> (makin rendah makin baik).
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {kriteriaList.map((k, idx) => (
            <div key={k.kode} className="flex items-center justify-between bg-gray-50 dark:bg-slate-800/70 rounded-lg p-3 border border-gray-200 dark:border-slate-700">
              <div>
                <p className="text-xs text-gray-500 dark:text-slate-400">{k.kode}</p>
                <p className="font-semibold text-gray-800 dark:text-slate-100 text-sm">{k.nama}</p>
                <p className="text-xs text-blue-600 dark:text-blue-400 font-mono mt-0.5">Bobot: {(bobot[idx] * 100).toFixed(2)}%</p>
              </div>
              <button
                onClick={() => setConfirmation({
                  title: 'Ubah jenis kriteria?',
                  message: `Ubah ${k.nama} dari ${k.jenis === 'benefit' ? 'Benefit' : 'Cost'} menjadi ${k.jenis === 'benefit' ? 'Cost' : 'Benefit'}? Perubahan ini akan memengaruhi hasil peringkat.`,
                  confirmText: 'Ya, ubah',
                  onConfirm: () => toggleJenisKriteria(k.kode),
                })}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  k.jenis === 'benefit'
                    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 dark:hover:bg-emerald-900/60'
                    : 'bg-red-100 text-red-800 hover:bg-red-200 border border-red-300 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800 dark:hover:bg-red-900/60'
                }`}
                title="Klik untuk ubah Benefit / Cost"
              >
                {k.jenis === 'benefit' ? '↑ BENEFIT' : '↓ COST'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Matriks perbandingan (INTERAKTIF) */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-1">Perbandingan Tingkat Kepentingan</h3>
        <p className="text-xs text-gray-500 dark:text-slate-400 mb-3">
          Pilih tingkat kepentingan pada kolom berwarna biru.
        </p>
        <div className="overflow-auto">
          <table className="min-w-full text-sm border dark:border-slate-700 rounded-lg">
            <thead className="bg-gray-50 dark:bg-slate-800">
              <tr>
                <th className="px-3 py-2 border-b border-r dark:border-slate-700 text-left">Kriteria</th>
                {labelKriteria.map((l, j) => (
                  <th key={j} className="px-3 py-2 border-b dark:border-slate-700 text-center font-semibold text-gray-700 dark:text-slate-200">{l}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matriks.map((row, i) => (
                <tr key={i} className={i % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-gray-50 dark:bg-slate-800/40'}>
                  <td className="px-3 py-2 border-b border-r dark:border-slate-700 font-semibold text-gray-700 dark:text-slate-200 whitespace-nowrap">
                    {labelKriteria[i]}
                  </td>
                  {row.map((val, j) => {
                    if (i === j) {
                      return (
                        <td key={j} className="px-3 py-2 border-b dark:border-slate-700 text-center font-mono bg-gray-100 dark:bg-slate-800 font-bold text-gray-500 dark:text-slate-400">
                          1
                        </td>
                      );
                    }
                    if (i < j) {
                      return (
                        <td key={j} className="px-2 py-1.5 border-b dark:border-slate-700 text-center bg-blue-50/60 dark:bg-blue-950/30">
                          <select
                            value={SAATY_OPTIONS.find(o => Math.abs(o.val - val) < 0.001)?.val ?? val}
                            onChange={(e) => {
                              const newValue = parseFloat(e.target.value);
                              setConfirmation({
                                title: 'Ubah perbandingan kriteria?',
                                message: `Ubah perbandingan ${kriteriaList[i].nama} terhadap ${kriteriaList[j].nama} menjadi ${SAATY_OPTIONS.find(option => option.val === newValue)?.label ?? newValue}? Bobot dan peringkat akan dihitung ulang.`,
                                confirmText: 'Ya, ubah',
                                onConfirm: () => updateMatriksAHP(i, j, newValue),
                              });
                            }}
                            className="w-full max-w-[160px] px-2 py-1 text-xs font-mono font-semibold text-blue-900 dark:text-blue-200 bg-white dark:bg-slate-800 border border-blue-300 dark:border-blue-700 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                          >
                            {SAATY_OPTIONS.map(opt => (
                              <option key={opt.label} value={opt.val}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </td>
                      );
                    }
                    return (
                      <td key={j} className="px-3 py-2 border-b dark:border-slate-700 text-center font-mono text-gray-500 dark:text-slate-400">
                        {fmt(val)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bobot kriteria */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-1">Bobot Kriteria</h3>
        <p className="text-xs text-gray-500 dark:text-slate-400 mb-4">
          Persentase bobot menunjukkan tingkat pengaruh setiap kriteria.
        </p>
        <div className="space-y-3">
          {labelKriteria.map((l, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="text-xs text-gray-600 dark:text-slate-400 w-40 shrink-0">{l}</span>
              <div className="flex-1 bg-gray-200 dark:bg-slate-700 rounded-full h-4 overflow-hidden">
                <div
                  className="bg-blue-500 h-4 rounded-full flex items-center justify-end pr-2 transition-all duration-300"
                  style={{ width: `${Math.max(bobot[i] * 100, 5)}%` }}
                >
                  <span className="text-white text-xs font-bold">{(bobot[i] * 100).toFixed(2)}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pemeriksaan kesesuaian */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-3">Pemeriksaan Kesesuaian Penilaian</h3>
        <div className={`border rounded-lg p-4 ${
          konsisten
            ? 'bg-green-50 border-green-200 text-green-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300'
            : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-800 dark:text-red-300'
        }`}>
          <p className="font-bold">
            {konsisten ? 'Penilaian konsisten' : 'Penilaian belum konsisten'}
          </p>
          <p className="text-sm mt-1">
            {konsisten
              ? 'Perbandingan kriteria sudah sesuai untuk digunakan dalam proses peringkat.'
              : 'Sesuaikan kembali tingkat kepentingan antar kriteria agar penilaian lebih konsisten.'}
          </p>
        </div>
      </div>

      {/* Skala Saaty */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-3">Referensi Skala Saaty (1–9)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
          {[
            [1, 'Sama penting'],
            [3, 'Sedikit lebih penting'],
            [5, 'Lebih penting'],
            [7, 'Sangat lebih penting'],
            [9, 'Mutlak lebih penting'],
            ['2,4,6,8', 'Nilai antara'],
          ].map(([val, ket]) => (
            <div key={val} className="flex items-center gap-3 bg-gray-50 dark:bg-slate-800/70 rounded-lg px-3 py-2 border border-gray-200 dark:border-slate-700">
              <span className="bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 font-bold text-sm px-2 py-1 rounded min-w-[40px] text-center">{val}</span>
              <span className="text-gray-700 dark:text-slate-300">{ket}</span>
            </div>
          ))}
        </div>
      </div>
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
