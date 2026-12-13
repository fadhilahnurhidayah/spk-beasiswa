import { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Upload, RotateCcw, UserPlus, Trash2, Pencil, ListChecks } from 'lucide-react';
import { useSPK } from '../context/SPKContext';
import { Badge, SectionHeader, ConfirmDialog } from '../components/ui';

export default function DataMahasiswa() {
  const {
    data: dataset,
    kriteriaList,
    tambahMahasiswa,
    hapusMahasiswa,
    hapusBanyakMahasiswa,
    updateMahasiswa,
    replaceDataset,
    resetData,
  } = useSPK();

  const fileInputRef = useRef(null);
  const [uploadMsg, setUploadMsg] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    nama: '',
    ipk: '',
    penghasilan: '',
    prestasi: '',
    tanggungan: '',
  });

  const updateFormField = (field, value) => {
    const config = {
      ipk: { integerDigits: 1, decimals: 2 },
      penghasilan: { integerDigits: 3, decimals: 1 },
      prestasi: { integerDigits: 3, decimals: 0 },
      tanggungan: { integerDigits: 2, decimals: 0 },
    }[field];
    if (!config) {
      setForm(prev => ({ ...prev, [field]: value }));
      return;
    }
    let clean = value.replace(/[^\d.]/g, '');
    const decimalAt = clean.indexOf('.');
    if (decimalAt >= 0) {
      clean = `${clean.slice(0, decimalAt)}.${clean.slice(decimalAt + 1).replace(/\./g, '').slice(0, config.decimals)}`;
    }
    const [integer = '', fraction] = clean.split('.');
    clean = integer.slice(0, config.integerDigits) + (fraction !== undefined ? `.${fraction}` : '');
    setForm(prev => ({ ...prev, [field]: clean }));
  };

  const resetForm = () => {
    setForm({ nama: '', ipk: '', penghasilan: '', prestasi: '', tanggungan: '' });
    setEditingId(null);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const values = {
      ipk: Number(form.ipk),
      penghasilan: Number(form.penghasilan),
      prestasi: Number(form.prestasi),
      tanggungan: Number(form.tanggungan),
    };
    if (!form.nama.trim() || !Object.values(values).every(Number.isFinite)
      || values.ipk < 0 || values.ipk > 4
      || values.penghasilan < 0.1 || values.penghasilan > 999.9
      || values.prestasi < 0 || values.prestasi > 100
      || !Number.isInteger(values.tanggungan) || values.tanggungan < 1 || values.tanggungan > 99) {
      setUploadMsg({ type: 'err', text: 'Periksa input: IPK 0–4 (maks. 2 desimal), penghasilan 0,1–999,9, prestasi 0–100, dan tanggungan 1–99.' });
      return;
    }
    const record = {
      nama: form.nama.trim(),
      ...values,
    };
    const recordId = editingId;
    const isEditing = recordId !== null;
    setConfirmation({
      title: isEditing ? 'Simpan perubahan data?' : 'Tambah data mahasiswa?',
      message: isEditing
        ? `Perbarui data ${record.nama} dengan nilai yang dimasukkan?`
        : `Tambahkan ${record.nama} ke daftar alternatif seleksi?`,
      confirmText: isEditing ? 'Simpan perubahan' : 'Ya, tambahkan',
      onConfirm: () => {
        if (isEditing) {
          const current = dataset.find(item => item.id === recordId);
          updateMahasiswa(recordId, { ...current, ...record });
          setUploadMsg({ type: 'ok', text: `Data ${record.nama} berhasil diperbarui.` });
        } else {
          tambahMahasiswa({
            ...record,
            nilaiFuzzy: 0,
            kategori: 'DIPERTIMBANGKAN',
          });
          setUploadMsg({ type: 'ok', text: `Data ${record.nama} berhasil ditambahkan.` });
        }
        resetForm();
      },
    });
  };

  const beginEdit = (row) => {
    setEditingId(row.id);
    setForm({
      nama: row.nama,
      ipk: String(row.ipk),
      penghasilan: String(row.penghasilan),
      prestasi: String(row.prestasi),
      tanggungan: String(row.tanggungan),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBulkDelete = () => {
    if (!selectedIds.length) return;
    if (dataset.length - selectedIds.length < 2) {
      setUploadMsg({ type: 'err', text: 'Sisakan minimal 2 alternatif agar perhitungan tetap dapat dilakukan.' });
      return;
    }
    const idsToDelete = [...selectedIds];
    setConfirmation({
      title: 'Hapus data terpilih?',
      message: `Yakin ingin menghapus ${idsToDelete.length} data yang dipilih? Tindakan ini tidak dapat dibatalkan.`,
      confirmText: 'Ya, hapus',
      onConfirm: () => {
        hapusBanyakMahasiswa(idsToDelete);
        setUploadMsg({ type: 'ok', text: `${idsToDelete.length} data berhasil dihapus.` });
        setSelectedIds([]);
      },
    });
  };

  const requestDeleteRow = (row) => {
    setConfirmation({
      title: 'Hapus data mahasiswa?',
      message: `Hapus data ${row.nama} dari daftar alternatif? Tindakan ini tidak dapat dibatalkan.`,
      confirmText: 'Ya, hapus',
      onConfirm: () => {
        hapusMahasiswa(row.id);
        setSelectedIds(prev => prev.filter(id => id !== row.id));
      },
    });
  };

  const toggleSelected = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(value => value !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    setSelectedIds(selectedIds.length === dataset.length ? [] : dataset.map(row => row.id));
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

        setConfirmation({
          title: 'Ganti data dengan file impor?',
          message: `File ${file.name} berisi ${parsed.length} data. Data saat ini akan diganti sepenuhnya. Lanjutkan?`,
          confirmText: 'Ya, impor data',
          onConfirm: () => {
            replaceDataset(parsed);
            setSelectedIds([]);
            setUploadMsg({ type: 'ok', text: `Berhasil mengimpor ${parsed.length} data dari "${file.name}".` });
          },
        });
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
              setConfirmation({
                title: 'Reset data mahasiswa?',
                message: 'Data akan dikembalikan ke dataset bawaan dan perubahan saat ini akan hilang. Lanjutkan?',
                confirmText: 'Ya, reset data',
                onConfirm: () => {
                  resetData();
                  setSelectedIds([]);
                  setUploadMsg({ type: 'ok', text: 'Dataset dikembalikan ke 20 data Kaggle bawaan.' });
                },
              });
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

      {/* Form Tambah Mahasiswa */}
      <form onSubmit={handleAdd} className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5">
        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-3 flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>{editingId !== null ? 'Edit Alternatif Mahasiswa' : 'Tambah Alternatif Mahasiswa'}</span>
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          <input
            type="text"
            placeholder="Nama"
            value={form.nama}
            onChange={e => updateFormField('nama', e.target.value)}
            required
            className="px-3 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            inputMode="decimal"
            maxLength={4}
            pattern="[0-4](\\.[0-9]{1,2})?"
            placeholder="IPK (0-4)"
            value={form.ipk}
            onChange={e => updateFormField('ipk', e.target.value)}
            required
            className="px-3 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            inputMode="decimal"
            maxLength={5}
            pattern="[0-9]{1,3}(\\.[0-9])?"
            placeholder="Penghasilan (Jt)"
            value={form.penghasilan}
            onChange={e => updateFormField('penghasilan', e.target.value)}
            required
            className="px-3 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            inputMode="numeric"
            maxLength={3}
            pattern="[0-9]{1,3}"
            placeholder="Prestasi (0-100)"
            value={form.prestasi}
            onChange={e => updateFormField('prestasi', e.target.value)}
            required
            className="px-3 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            inputMode="numeric"
            maxLength={2}
            pattern="[0-9]{1,2}"
            placeholder="Tanggungan"
            value={form.tanggungan}
            onChange={e => updateFormField('tanggungan', e.target.value)}
            required
            className="px-3 py-2 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition cursor-pointer"
          >
            {editingId !== null ? 'Simpan Perubahan' : 'Tambah'}
          </button>
          {editingId !== null && (
            <button type="button" onClick={resetForm} className="px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-gray-800 dark:text-white text-sm font-semibold rounded-lg transition cursor-pointer">
              Batal
            </button>
          )}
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
        <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-semibold text-gray-700 dark:text-slate-200">Tabel Data Lengkap ({dataset.length} Alternatif)</h3>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500 dark:text-slate-400">Pilih banyak untuk hapus · Edit per baris · {selectedIds.length} dipilih</span>
            <button
              type="button"
              onClick={handleBulkDelete}
              disabled={!selectedIds.length}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <ListChecks className="w-3.5 h-3.5" />
              <span>Hapus Terpilih</span>
            </button>
          </div>
        </div>
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 dark:bg-slate-800 sticky top-0">
              <tr>
                <th className="px-3 py-2 text-center border-b dark:border-slate-700">
                  <input type="checkbox" aria-label="Pilih semua data" checked={dataset.length > 0 && selectedIds.length === dataset.length} onChange={toggleSelectAll} />
                </th>
                <th className="px-3 py-2 text-left font-semibold text-gray-700 dark:text-slate-200 border-b dark:border-slate-700">No</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-700 dark:text-slate-200 border-b dark:border-slate-700">Nama</th>
                <th className="px-3 py-2 text-center font-semibold text-blue-700 dark:text-blue-400 border-b dark:border-slate-700">IPK (C1)</th>
                <th className="px-3 py-2 text-center font-semibold text-orange-700 dark:text-orange-400 border-b dark:border-slate-700">Penghasilan/Jt (C2)</th>
                <th className="px-3 py-2 text-center font-semibold text-blue-700 dark:text-blue-400 border-b dark:border-slate-700">Prestasi (C3)</th>
                <th className="px-3 py-2 text-center font-semibold text-blue-700 dark:text-blue-400 border-b dark:border-slate-700">Tanggungan (C4)</th>
                <th className="px-3 py-2 text-center font-semibold text-gray-500 dark:text-slate-400 border-b dark:border-slate-700">Kategori</th>
                <th className="px-3 py-2 text-center font-semibold text-gray-500 dark:text-slate-400 border-b dark:border-slate-700">Aksi</th>
              </tr>
              <tr className="bg-gray-100 dark:bg-slate-800/70">
                <td colSpan="3" className="px-3 py-1 text-xs text-gray-400 dark:text-slate-500">Jenis kriteria →</td>
                {kriteriaList.map(k => (
                  <td key={k.kode} className={`px-3 py-1 text-xs text-center ${k.jenis === 'benefit' ? 'text-green-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                    {k.jenis === 'benefit' ? 'benefit ↑' : 'cost ↓'}
                  </td>
                ))}
                <td className="px-3 py-1"></td>
                <td className="px-3 py-1"></td>
              </tr>
            </thead>
            <tbody>
              {dataset.map((row, i) => (
                <tr key={row.id} className={`${i % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-gray-50 dark:bg-slate-800/40'} ${selectedIds.includes(row.id) ? 'ring-1 ring-inset ring-blue-400' : ''}`}>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">
                    <input type="checkbox" aria-label={`Pilih ${row.nama}`} checked={selectedIds.includes(row.id)} onChange={() => toggleSelected(row.id)} />
                  </td>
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
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">
                    <Badge kategori={row.kategori} />
                  </td>
                  <td className="px-3 py-2 border-b dark:border-slate-800 text-center">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => beginEdit(row)}
                        className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
                        title="Edit baris"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => requestDeleteRow(row)}
                        disabled={dataset.length <= 2}
                        className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 disabled:opacity-30 cursor-pointer"
                        title="Hapus baris"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
