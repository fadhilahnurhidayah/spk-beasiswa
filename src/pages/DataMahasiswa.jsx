import { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Upload, RotateCcw, UserPlus, Trash2 } from 'lucide-react';
import { useSPK } from '../context/SPKContext';
import { Badge, SectionHeader, InfoBox } from '../components/ui';

export default function DataMahasiswa() {
  const {
    data: dataset,
    kriteriaList,
    tambahMahasiswa,
    hapusMahasiswa,
    replaceDataset,
    resetData,
  } = useSPK();

  const fileInputRef = useRef(null);
  const [uploadMsg, setUploadMsg] = useState(null);
  const [form, setForm] = useState({
    nama: '',
    ipk: '',
    penghasilan: '',
    prestasi: '',
    tanggungan: '',
  });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.nama.trim()) return;
    tambahMahasiswa({
      nama: form.nama.trim(),
      ipk: parseFloat(form.ipk) || 0,
      penghasilan: parseFloat(form.penghasilan) || 1,
      prestasi: parseFloat(form.prestasi) || 0,
      tanggungan: parseInt(form.tanggungan, 10) || 1,
      nilaiFuzzy: 0,
      kategori: 'DIPERTIMBANGKAN',
    });
    setForm({ nama: '', ipk: '', penghasilan: '', prestasi: '', tanggungan: '' });
  };

  const handleImportExcel = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(evt.target.result, { type: 'array' });
        const sheetName = wb.SheetNames[0];
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName]);

        if (!rows.length) {
          setUploadMsg({ type: 'err', text: 'File Excel kosong.' });
          return;
        }

        // Mapping fleksibel sesuai nama kolom Kaggle atau nama umum
        const parsed = rows.map((r, idx) => {
          const nama = r.Nama ?? r.nama ?? r.Name ?? `Mahasiswa ${idx + 1}`;
          const ipk = parseFloat(r.IPK ?? r.ipk ?? 0);
          const penghasilan = parseFloat(r['Penghasilan (Juta)'] ?? r.Penghasilan ?? r.penghasilan ?? 1);
          const prestasi = parseFloat(r['Prestasi (0-100)'] ?? r.Prestasi ?? r.prestasi ?? 0);
          const tanggungan = parseInt(r.Tanggungan ?? r.tanggungan ?? 1, 10);
          const nilaiFuzzy = parseFloat(r['Nilai Fuzzy'] ?? r.nilaiFuzzy ?? 0);
          const kategori = r.Kategori ?? r.kategori ?? 'DIPERTIMBANGKAN';

          return {
            id: idx + 1,
            nama: String(nama),
            ipk: isNaN(ipk) ? 0 : ipk,
            penghasilan: isNaN(penghasilan) || penghasilan <= 0 ? 1 : penghasilan,
            prestasi: isNaN(prestasi) ? 0 : prestasi,
            tanggungan: isNaN(tanggungan) ? 1 : tanggungan,
            nilaiFuzzy: isNaN(nilaiFuzzy) ? 0 : nilaiFuzzy,
            kategori: String(kategori).toUpperCase(),
          };
        });

        replaceDataset(parsed);
        setUploadMsg({ type: 'ok', text: `Berhasil mengimpor ${parsed.length} data dari "${file.name}".` });
      } catch (err) {
        setUploadMsg({ type: 'err', text: 'Gagal membaca file Excel: ' + err.message });
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <SectionHeader
          title="Data Mahasiswa"
          sub={`Total ${dataset.length} alternatif — mendukung tambah manual atau import Excel (.xlsx)`}
        />
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleImportExcel}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow transition cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import Excel (.xlsx)</span>
          </button>
          <button
            onClick={() => {
              resetData();
              setUploadMsg({ type: 'ok', text: 'Dataset dikembalikan ke 20 data Kaggle bawaan.' });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-800 hover:bg-gray-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border dark:border-slate-700 text-white text-xs font-semibold rounded-lg shadow transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset ke Data Kaggle</span>
          </button>
        </div>
      </div>

      {uploadMsg && (
        <div className={`p-3 rounded-lg text-sm border ${
          uploadMsg.type === 'ok'
            ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300'
            : 'bg-red-50 border-red-300 text-red-800 dark:bg-red-950/50 dark:border-red-800 dark:text-red-300'
        }`}>
          {uploadMsg.text}
        </div>
      )}

      <InfoBox title="Sumber Data">
        <p>
          Default menggunakan dataset Kaggle (<strong>20 alternatif</strong> mahasiswa).
          Anda juga dapat mengunggah file <code>.xlsx</code> lain (kolom: Nama, IPK, Penghasilan (Juta), Prestasi (0-100), Tanggungan)
          atau menambah data secara manual di bawah. Seluruh perhitungan AHP dan TOPSIS otomatis mengikuti data terbaru.
        </p>
      </InfoBox>

      {/* Form Tambah Mahasiswa */}
      <form onSubmit={handleAdd} className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-3 flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>Tambah Alternatif Mahasiswa</span>
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          <input
            type="text"
            placeholder="Nama"
            value={form.nama}
            onChange={e => setForm({ ...form, nama: e.target.value })}
            required
            className="px-3 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="number"
            step="0.01"
            min="0"
            max="4"
            placeholder="IPK (0-4)"
            value={form.ipk}
            onChange={e => setForm({ ...form, ipk: e.target.value })}
            required
            className="px-3 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="number"
            step="0.1"
            min="0.1"
            placeholder="Penghasilan (Jt)"
            value={form.penghasilan}
            onChange={e => setForm({ ...form, penghasilan: e.target.value })}
            required
            className="px-3 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="number"
            min="0"
            max="100"
            placeholder="Prestasi (0-100)"
            value={form.prestasi}
            onChange={e => setForm({ ...form, prestasi: e.target.value })}
            required
            className="px-3 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="number"
            min="1"
            placeholder="Tanggungan"
            value={form.tanggungan}
            onChange={e => setForm({ ...form, tanggungan: e.target.value })}
            required
            className="px-3 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition cursor-pointer"
          >
            Tambah
          </button>
        </div>
      </form>

      {/* Kriteria */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-3">Kriteria yang Digunakan</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {kriteriaList.map(k => (
            <div key={k.kode} className="bg-gray-50 dark:bg-slate-800/70 rounded-lg p-3 border border-gray-200 dark:border-slate-700">
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 text-xs font-bold px-2 py-0.5 rounded">{k.kode}</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                  k.jenis === 'benefit'
                    ? 'bg-green-100 text-green-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300'
                }`}>{k.jenis.toUpperCase()}</span>
              </div>
              <p className="font-semibold text-gray-800 dark:text-slate-100 text-sm">{k.nama}</p>
              {k.satuan && <p className="text-xs text-gray-500 dark:text-slate-400">Satuan: {k.satuan}</p>}
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{k.keterangan}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabel data */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800">
          <h3 className="font-semibold text-gray-700 dark:text-slate-200">Tabel Data Lengkap ({dataset.length} Alternatif)</h3>
        </div>
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 dark:bg-slate-800 sticky top-0">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-gray-700 dark:text-slate-200 border-b dark:border-slate-700">No</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-700 dark:text-slate-200 border-b dark:border-slate-700">Nama</th>
                <th className="px-3 py-2 text-center font-semibold text-blue-700 dark:text-blue-400 border-b dark:border-slate-700">IPK (C1)</th>
                <th className="px-3 py-2 text-center font-semibold text-orange-700 dark:text-orange-400 border-b dark:border-slate-700">Penghasilan/Jt (C2)</th>
                <th className="px-3 py-2 text-center font-semibold text-blue-700 dark:text-blue-400 border-b dark:border-slate-700">Prestasi (C3)</th>
                <th className="px-3 py-2 text-center font-semibold text-blue-700 dark:text-blue-400 border-b dark:border-slate-700">Tanggungan (C4)</th>
                <th className="px-3 py-2 text-center font-semibold text-gray-500 dark:text-slate-400 border-b dark:border-slate-700">Nilai Fuzzy*</th>
                <th className="px-3 py-2 text-center font-semibold text-gray-500 dark:text-slate-400 border-b dark:border-slate-700">Kategori*</th>
                <th className="px-3 py-2 text-center font-semibold text-gray-500 dark:text-slate-400 border-b dark:border-slate-700">Aksi</th>
              </tr>
              <tr className="bg-gray-100 dark:bg-slate-800/70">
                <td colSpan="2" className="px-3 py-1 text-xs text-gray-400 dark:text-slate-500">Jenis kriteria →</td>
                {kriteriaList.map(k => (
                  <td key={k.kode} className={`px-3 py-1 text-xs text-center ${k.jenis === 'benefit' ? 'text-green-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                    {k.jenis === 'benefit' ? 'benefit ↑' : 'cost ↓'}
                  </td>
                ))}
                <td className="px-3 py-1 text-xs text-gray-400 dark:text-slate-500 text-center">validasi</td>
                <td className="px-3 py-1 text-xs text-gray-400 dark:text-slate-500 text-center">validasi</td>
                <td className="px-3 py-1"></td>
              </tr>
            </thead>
            <tbody>
              {dataset.map((row, i) => (
                <tr key={row.id} className={i % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-gray-50 dark:bg-slate-800/40'}>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-gray-500 dark:text-slate-400">{i + 1}</td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 font-medium text-gray-800 dark:text-slate-200">{row.nama}</td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">
                    <span className={`font-mono ${row.ipk >= 3.5 ? 'text-green-700 dark:text-emerald-400 font-bold' : row.ipk < 3 ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-slate-300'}`}>
                      {row.ipk.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">
                    <span className={`font-mono ${row.penghasilan <= 3 ? 'text-green-700 dark:text-emerald-400 font-bold' : row.penghasilan > 8 ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-slate-300'}`}>
                      {row.penghasilan.toFixed(1)}
                    </span>
                  </td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">
                    <span className={`font-mono ${row.prestasi >= 80 ? 'text-green-700 dark:text-emerald-400 font-bold' : row.prestasi < 60 ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-slate-300'}`}>
                      {row.prestasi}
                    </span>
                  </td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center font-mono">{row.tanggungan}</td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center text-gray-500 dark:text-slate-400 font-mono">{row.nilaiFuzzy}</td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">
                    <Badge kategori={row.kategori} />
                  </td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">
                    <button
                      onClick={() => hapusMahasiswa(row.id)}
                      disabled={dataset.length <= 2}
                      className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 disabled:opacity-30 cursor-pointer"
                      title="Hapus baris"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t dark:border-slate-800 text-xs text-gray-400 dark:text-slate-500">
          * Kolom bertanda bintang berasal dari dataset asli dan hanya digunakan sebagai pembanding validasi (bukan input perhitungan AHP–TOPSIS).
        </div>
      </div>

      {/* Statistik deskriptif */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-3">Statistik Deskriptif</h3>
        <div className="overflow-auto">
          <table className="min-w-full text-sm border dark:border-slate-700 rounded-lg">
            <thead className="bg-gray-50 dark:bg-slate-800">
              <tr>
                <th className="px-3 py-2 text-left border-b dark:border-slate-700">Kriteria</th>
                <th className="px-3 py-2 text-center border-b dark:border-slate-700">Min</th>
                <th className="px-3 py-2 text-center border-b dark:border-slate-700">Max</th>
                <th className="px-3 py-2 text-center border-b dark:border-slate-700">Rata-rata</th>
              </tr>
            </thead>
            <tbody>
              {kriteriaList.map(k => {
                const vals = dataset.map(d => d[k.field]);
                const mn  = vals.length ? Math.min(...vals) : 0;
                const mx  = vals.length ? Math.max(...vals) : 0;
                const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
                return (
                  <tr key={k.kode} className="border-b dark:border-slate-800">
                    <td className="px-3 py-2 font-medium">{k.kode} — {k.nama}</td>
                    <td className="px-3 py-2 text-center font-mono">{mn}</td>
                    <td className="px-3 py-2 text-center font-mono">{mx}</td>
                    <td className="px-3 py-2 text-center font-mono">{avg.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
