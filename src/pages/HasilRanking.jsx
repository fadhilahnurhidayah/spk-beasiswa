import { useState } from 'react';
import { Award, CheckCircle2, AlertTriangle, Users } from 'lucide-react';
import { useSPK } from '../context/SPKContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { SectionHeader, Badge, RankBadge, InfoBox, ConfirmDialog } from '../components/ui';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  ResponsiveContainer, CartesianGrid
} from 'recharts';

export default function HasilRanking() {
  const { hasilTOPSIS, targetPenerima, setTargetPenerima } = useSPK();
  const { isDark } = useTheme();
  const { user, isMahasiswa, isAdmin } = useAuth();
  const { hasilUrut: topUrut } = hasilTOPSIS;
  const [targetInput, setTargetInput] = useState(String(targetPenerima));
  const [confirmation, setConfirmation] = useState(null);
  const calonDalamTarget = topUrut.slice(0, targetPenerima);

  const simpanTarget = (event) => {
    event.preventDefault();
    const target = Number.parseInt(targetInput, 10);
    if (!Number.isInteger(target) || target < 1 || target > 999) {
      setTargetInput(String(targetPenerima));
      return;
    }
    setConfirmation({
      title: 'Ubah target penerima?',
      message: `Target penerima akan diubah dari ${targetPenerima} menjadi ${target} orang. Daftar usulan dan status peringkat akan ikut diperbarui.`,
      confirmText: 'Ya, ubah target',
      onConfirm: () => {
        setTargetPenerima(target);
        setTargetInput(String(target));
      },
    });
  };

  const chartData = topUrut.map(t => ({
    name:   t.nama,
    'Nilai Preferensi': parseFloat(t.v.toFixed(4)),
    rank:   t.rank,
  }));

  if (isMahasiswa) {
    const myResult = topUrut.find(
      item => item.id === user?.mahasiswaId ||
        item.nama.toLowerCase() === user?.nama?.toLowerCase()
    );

    return (
      <div className="p-6 space-y-6">
        <SectionHeader
          title="Hasil Seleksi Saya"
          sub="Informasi hasil seleksi untuk akun mahasiswa Anda"
        />

        {!myResult ? (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 p-6 text-center">
            <p className="font-semibold text-gray-800 dark:text-slate-100">
              Data seleksi belum tersedia
            </p>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
              Lengkapi data pengajuan pada dashboard terlebih dahulu.
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
              <div>
                <p className="text-xs text-gray-500 dark:text-slate-400">Nama Mahasiswa</p>
                <p className="text-xl font-bold text-gray-900 dark:text-slate-100">{myResult.nama}</p>
              </div>
              <span className="text-xs font-semibold text-gray-500 dark:text-slate-400">
                Hasil seleksi final
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <div className="rounded-lg border border-gray-200 dark:border-slate-700 p-4">
                <p className="text-xs text-gray-500 dark:text-slate-400">Peringkat</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">#{myResult.rank}</p>
              </div>
              <div className="rounded-lg border border-gray-200 dark:border-slate-700 p-4">
                <p className="text-xs text-gray-500 dark:text-slate-400">IPK</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-slate-100">{myResult.ipk.toFixed(2)}</p>
              </div>
              <div className="rounded-lg border border-gray-200 dark:border-slate-700 p-4">
                <p className="text-xs text-gray-500 dark:text-slate-400">Prestasi</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-slate-100">{myResult.prestasi}</p>
              </div>
              <div className="rounded-lg border border-gray-200 dark:border-slate-700 p-4">
                <p className="text-xs text-gray-500 dark:text-slate-400">Penghasilan / Tanggungan</p>
                <p className="text-lg font-bold text-gray-900 dark:text-slate-100">Rp{myResult.penghasilan}jt / {myResult.tanggungan}</p>
              </div>
            </div>

            <div className={`rounded-xl p-5 border ${
              myResult.rank <= targetPenerima
                ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800'
                : 'bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800'
            }`}>
              <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">Status Seleksi</p>
              <p className={`text-xl font-bold ${
                myResult.rank <= targetPenerima
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-amber-700 dark:text-amber-300'
              }`}>
                {myResult.rank <= targetPenerima ? 'Masuk Target Usulan' : 'Belum Masuk Target'}
              </p>
              <p className="text-sm text-gray-600 dark:text-slate-300 mt-2">
                Status ini merupakan rekomendasi awal dan masih memerlukan verifikasi serta keputusan panitia.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <SectionHeader
        title="Hasil Ranking Final"
        sub={isAdmin
          ? 'Perangkingan akhir seleksi penerima beasiswa menggunakan metode Hybrid AHP–TOPSIS'
          : 'Hasil peringkat seleksi calon penerima beasiswa'}
      />

      <section className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="font-semibold text-gray-800 dark:text-slate-100">Target Penerima Beasiswa: {targetPenerima} orang</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">Usulan berdasarkan peringkat; keputusan akhir tetap melalui verifikasi dan persetujuan panitia.</p>
          </div>
        </div>
        {isAdmin && (
          <form onSubmit={simpanTarget} className="flex items-center gap-2">
            <label htmlFor="target-penerima" className="text-xs font-medium text-gray-600 dark:text-slate-300">Ubah target</label>
            <input
              id="target-penerima"
              type="number"
              min="1"
              max="999"
              step="1"
              value={targetInput}
              onChange={event => setTargetInput(event.target.value)}
              className="w-20 px-2.5 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 rounded-lg text-sm"
              aria-label="Jumlah target penerima beasiswa"
            />
            <button type="submit" className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition">
              Simpan
            </button>
          </form>
        )}
      </section>

      {/* Candidates within configured target */}
      <div>
        <h2 className="text-sm font-bold text-gray-700 dark:text-slate-200 mb-3">Usulan Peringkat Teratas ({calonDalamTarget.length} dari {targetPenerima} target)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {calonDalamTarget.map((h, idx) => {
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
                <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">{isAdmin ? 'Nilai V (TOPSIS)' : 'Nilai Preferensi'}</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{h.v.toFixed(4)}</p>
                <div className="mt-2"><Badge kategori={h.kategori} /></div>
              </div>
            </div>
          );
        })}
        </div>
      </div>

      {/* Chart nilai preferensi V */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
          <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-4">
            {isAdmin ? 'Grafik Nilai Preferensi TOPSIS' : 'Grafik Nilai Preferensi'} ({topUrut.length} Kandidat)
          </h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} margin={{ bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#f0f0f0'} />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#4b5563' }} angle={-30} textAnchor="end" height={50} />
            <YAxis domain={[0, 1]} tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#4b5563' }} />
            <Tooltip
              formatter={(v) => [v.toFixed(4), isAdmin ? 'Nilai V (TOPSIS)' : 'Nilai Preferensi']}
              contentStyle={isDark ? { backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' } : undefined}
            />
            <Legend />
            <Bar dataKey="Nilai Preferensi" name={isAdmin ? 'Nilai V (TOPSIS)' : 'Nilai Preferensi'} fill="#3b82f6" radius={[4,4,0,0]} />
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
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-300">{isAdmin ? 'V (TOPSIS)' : 'Nilai Preferensi'}</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Kategori</th>
                <th className="px-3 py-2 border-b dark:border-slate-700 text-center">Rekomendasi</th>
              </tr>
            </thead>
            <tbody>
              {topUrut.map((h, i) => {
                const isSelf = isMahasiswa && (h.id === user?.mahasiswaId || h.nama.toLowerCase() === user?.nama?.toLowerCase());
                const rekomendasi = h.rank <= targetPenerima
                  ? { label: 'Masuk Target Usulan', Icon: CheckCircle2, cls: 'text-green-700 dark:text-emerald-400' }
                  : { label: 'Belum Masuk Target', Icon: AlertTriangle, cls: 'text-amber-700 dark:text-amber-400' };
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
          Peringkat 1–{targetPenerima}: masuk target usulan · Peringkat selanjutnya: belum masuk target. Semua tetap menunggu verifikasi dan keputusan panitia.
        </p>
      </div>

      {isAdmin ? <InfoBox title="Analisis Pembahasan">
        <ul className="text-xs space-y-1 list-disc ml-4">
          <li><strong>{topUrut[0]?.nama}</strong> (Rank 1) unggul karena kombinasi IPK tinggi, penghasilan rendah, prestasi tinggi, dan tanggungan besar.</li>
          <li>Perhitungan membandingkan setiap kandidat dengan nilai ideal pada seluruh kriteria seleksi.</li>
          <li>Peringkat merupakan hasil pengolahan data, bukan keputusan final penerimaan beasiswa.</li>
        </ul>
      </InfoBox> : <InfoBox title="Informasi Hasil">
        <p>Peringkat disusun berdasarkan nilai dari data dan kriteria seleksi. Hasil ini merupakan rekomendasi awal; keputusan akhir mengikuti verifikasi berkas dan ketentuan penyelenggara beasiswa.</p>
      </InfoBox>}
      {confirmation && (
        <ConfirmDialog
          {...confirmation}
          onCancel={() => {
            setConfirmation(null);
            setTargetInput(String(targetPenerima));
          }}
          onConfirm={() => {
            confirmation.onConfirm();
            setConfirmation(null);
          }}
        />
      )}
    </div>
  );
}
