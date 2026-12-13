import { Info, CircleAlert } from 'lucide-react';

// Komponen UI yang dapat digunakan ulang

// Badge kategori berwarna
export function Badge({ kategori }) {
  const colorMap = {
    'LAYAK':           'bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    'DIPERTIMBANGKAN': 'bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    'TIDAK LAYAK':     'bg-red-100 text-red-800 border border-red-300 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${colorMap[kategori] || 'bg-gray-100 text-gray-700 dark:bg-slate-800 dark:text-slate-300'}`}>
      {kategori === 'TIDAK LAYAK'
        ? 'Tidak Layak'
        : kategori === 'DIPERTIMBANGKAN'
          ? 'Dipertimbangkan'
          : kategori === 'LAYAK'
            ? 'Layak'
            : kategori}
    </span>
  );
}

// Badge rank
export function RankBadge({ rank }) {
  const cls = rank === 1
    ? 'bg-yellow-400 text-yellow-950'
    : rank === 2
      ? 'bg-gray-300 text-gray-900 dark:bg-slate-500 dark:text-white'
      : rank === 3
        ? 'bg-amber-600 text-white'
        : 'bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300';
  return (
    <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${cls}`}>
      {rank}
    </span>
  );
}

// Kartu statistik
export function StatCard({ title, value, sub, color = 'blue' }) {
  const colors = {
    blue:  'from-blue-500 to-blue-700',
    green: 'from-emerald-500 to-emerald-700',
    amber: 'from-amber-500 to-amber-700',
    red:   'from-red-500 to-red-700',
    indigo:'from-indigo-500 to-indigo-700',
    purple:'from-purple-500 to-purple-700',
  };
  return (
    <div className={`bg-gradient-to-br ${colors[color]} text-white rounded-xl p-4 shadow`}>
      <p className="text-sm opacity-80 mb-1">{title}</p>
      <p className="text-3xl font-bold">{value}</p>
      {sub && <p className="text-xs opacity-70 mt-1">{sub}</p>}
    </div>
  );
}

// Tabel dengan header sticky
export function Table({ headers, rows, className = '' }) {
  return (
    <div className={`overflow-auto rounded-lg border border-gray-200 dark:border-slate-700 ${className}`}>
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50 dark:bg-slate-800 sticky top-0">
          <tr>
            {headers.map((h, i) => (
              <th
                key={i}
                className="px-3 py-2 text-left font-semibold text-gray-700 dark:text-slate-200 border-b border-gray-200 dark:border-slate-700 whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={i % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-gray-50 dark:bg-slate-800/50'}>
              {row.map((cell, j) => (
                <td key={j} className="px-3 py-2 border-b border-gray-100 dark:border-slate-800 text-gray-700 dark:text-slate-300">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Tooltip info
export function InfoBox({ title, children }) {
  return (
    <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/70 rounded-lg p-4 text-sm text-blue-900 dark:text-blue-100">
      {title && (
        <p className="font-semibold mb-1.5 text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
          <Info className="w-4 h-4 shrink-0" />
          <span>{title}</span>
        </p>
      )}
      {children}
    </div>
  );
}

export function ConfirmDialog({
  title = 'Konfirmasi perubahan',
  message,
  confirmText = 'Ya, lanjutkan',
  cancelText = 'Batal',
  onConfirm,
  onCancel,
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4" role="presentation">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            <CircleAlert className="h-5 w-5" />
          </div>
          <div>
            <h2 id="confirm-dialog-title" className="font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{message}</p>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">
            {cancelText}
          </button>
          <button type="button" onClick={onConfirm} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            {confirmText}
          </button>
        </div>
      </section>
    </div>
  );
}

// Section header
export function SectionHeader({ title, sub }) {
  return (
    <div className="mb-4">
      <h2 className="text-xl font-bold text-gray-800 dark:text-slate-100">{title}</h2>
      {sub && <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">{sub}</p>}
    </div>
  );
}

// Progress bar untuk nilai V / S
export function ProgressBar({ value, max = 1, color = 'blue' }) {
  const pct = Math.min((value / max) * 100, 100);
  const colors = {
    blue:  'bg-blue-500',
    green: 'bg-emerald-500',
    amber: 'bg-amber-500',
    red:   'bg-red-500',
  };
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-200 dark:bg-slate-700 rounded-full h-2">
        <div
          className={`${colors[color]} h-2 rounded-full transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-gray-600 dark:text-slate-400 w-10 text-right">{value.toFixed(4)}</span>
    </div>
  );
}
