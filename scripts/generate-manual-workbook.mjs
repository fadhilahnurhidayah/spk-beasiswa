import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'src/data/dataset.js'), 'utf8');
const rows = [...source.matchAll(/\{ id:\s*(\d+),\s*nama:\s*"([^"]+)",\s*ipk:\s*([\d.]+),\s*penghasilan:\s*([\d.]+),\s*prestasi:\s*(\d+),\s*tanggungan:\s*(\d+),\s*nilaiFuzzy:\s*([\d.]+),\s*kategori:\s*"([^"]+)"\s*\}/g)];
if (rows.length !== 20) throw new Error(`Dataset parser expected 20 rows; found ${rows.length}`);
const data = rows.map(([, id, nama, ipk, penghasilan, prestasi, tanggungan, nilaiFuzzy, kategori]) => ({
  id: Number(id), nama, ipk: Number(ipk), penghasilan: Number(penghasilan), prestasi: Number(prestasi),
  tanggungan: Number(tanggungan), nilaiFuzzy: Number(nilaiFuzzy), kategori,
}));
const criteria = ['IPK', 'Penghasilan Orang Tua', 'Prestasi', 'Jumlah Tanggungan'];
const matrix = [[1, 2, 3, 5], [1 / 2, 1, 2, 3], [1 / 3, 1 / 2, 1, 2], [1 / 5, 1 / 3, 1 / 2, 1]];
const colSums = matrix[0].map((_, j) => matrix.reduce((sum, row) => sum + row[j], 0));
const normalized = matrix.map(row => row.map((value, j) => value / colSums[j]));
const weights = normalized.map(row => row.reduce((sum, value) => sum + value, 0) / 4);
const lambda = colSums.reduce((sum, colSum, j) => sum + colSum * weights[j], 0);
const ci = (lambda - 4) / 3;
const cr = ci / 0.9;
const fields = ['ipk', 'penghasilan', 'prestasi', 'tanggungan'];
const denominators = fields.map(field => Math.sqrt(data.reduce((sum, row) => sum + row[field] ** 2, 0)));
const normalizedDecision = data.map(row => fields.map((field, j) => row[field] / denominators[j]));
const weighted = normalizedDecision.map(row => row.map((value, j) => value * weights[j]));
const benefit = [true, false, true, true];
const idealPositive = fields.map((_, j) => benefit[j] ? Math.max(...weighted.map(row => row[j])) : Math.min(...weighted.map(row => row[j])));
const idealNegative = fields.map((_, j) => benefit[j] ? Math.min(...weighted.map(row => row[j])) : Math.max(...weighted.map(row => row[j])));
const results = data.map((row, i) => {
  const dp = Math.sqrt(weighted[i].reduce((sum, val, j) => sum + (val - idealPositive[j]) ** 2, 0));
  const dm = Math.sqrt(weighted[i].reduce((sum, val, j) => sum + (val - idealNegative[j]) ** 2, 0));
  return { ...row, dp, dm, v: dm / (dp + dm) };
}).sort((a, b) => b.v - a.v).map((row, i) => ({ ...row, rank: i + 1 }));

const workbook = XLSX.utils.book_new();
const addSheet = (name, aoa, widths) => {
  const sheet = XLSX.utils.aoa_to_sheet(aoa);
  sheet['!cols'] = widths.map(wch => ({ wch }));
  sheet['!autofilter'] = { ref: sheet['!ref'] };
  XLSX.utils.book_append_sheet(workbook, sheet, name);
  return sheet;
};
const putFormula = (sheet, address, formula, value, type = 'n') => {
  sheet[address] = { t: type, f: formula.replace(/^=/, ''), v: value };
};

addSheet('Petunjuk', [
  ['PERHITUNGAN MANUAL SPK BEASISWA — AHP–TOPSIS'],
  ['Isi workbook', 'Data berisi 20 alternatif; AHP memuat matriks, normalisasi, bobot dan CR; TOPSIS memuat X, R, Y, jarak, nilai preferensi dan ranking; Validasi merangkum label pembanding.'],
  ['Urutan metode', 'AHP menentukan bobot kriteria. TOPSIS menggunakan bobot tersebut untuk mengurutkan alternatif. Rumus dan nilai hitung awal disediakan; ubah nilai pada sheet Data dan buka kembali dengan Excel untuk memperbarui rumus.'],
  ['Kriteria C1', 'IPK (benefit): makin tinggi makin baik; rentang dataset contoh 2,40–3,95.'],
  ['Kriteria C2', 'Penghasilan orang tua (cost), satuan juta rupiah per bulan menurut asumsi penelitian; makin rendah makin diprioritaskan.'],
  ['Kriteria C3', 'Prestasi (benefit), angka skor 0–100 pada dataset; contoh yang tersedia berkisar 45–95. Dataset tidak menjelaskan rubrik atau cara menghasilkan skor. Angka ini bukan jumlah sertifikat dan tidak dihitung oleh aplikasi. Untuk penggunaan nyata, susun rubrik terukur (misalnya jenis/tingkat/validitas prestasi) dan dokumentasikan sebelum memberi skor.'],
  ['Kriteria C4', 'Jumlah tanggungan (benefit): makin banyak makin diprioritaskan; satuan orang.'],
  ['Kolom pembanding', 'Nilai Fuzzy dan Kategori adalah kolom bawaan dataset, bukan input TOPSIS. Kategori hanya dipakai untuk perbandingan deskriptif; tidak menjadi target yang otomatis dihasilkan oleh TOPSIS.'],
  ['Label kategori', 'Label dataset: Layak, Dipertimbangkan, Tidak Layak. Sebaiknya dipertahankan pada validasi agar sesuai sumber. Untuk rekomendasi baru, gunakan istilah “Direkomendasikan”, “Perlu Ditinjau”, “Belum Direkomendasikan” hanya jika batas skor/ranking dan kuota ditetapkan resmi; aplikasi saat ini tidak menetapkan batas kelayakan formal.'],
  ['Catatan interpretasi', 'Hasil adalah urutan relatif dari alternatif yang ada, bukan keputusan beasiswa otomatis. AHP/TOPSIS bergantung pada matriks perbandingan dan data input. Perubahan data mengubah ranking.'],
  ['Rumus normalisasi TOPSIS', 'r_ij = x_ij / akar(jumlah_i x_ij^2); y_ij = bobot_j × r_ij. Benefit: A+ maksimum/A− minimum; cost: A+ minimum/A− maksimum.'],
  ['Rumus preferensi', 'D+ dan D− adalah jarak Euclidean ke solusi ideal; V_i = D−/(D+ + D−). Ranking V terbesar ke terkecil.'],
], [29, 120]);

const dataRows = [['ID', 'Nama', 'IPK', 'Penghasilan Ortu (Juta)', 'Prestasi (0–100)', 'Tanggungan (Orang)', 'Nilai Fuzzy (pembanding)', 'Kategori (pembanding)']];
for (const row of data) dataRows.push([row.id, row.nama, row.ipk, row.penghasilan, row.prestasi, row.tanggungan, row.nilaiFuzzy, row.kategori]);
const dataSheet = addSheet('Data', dataRows, [8, 18, 12, 24, 20, 22, 24, 22]);
dataSheet['!freeze'] = { xSplit: 0, ySplit: 1 };

const ahpRows = Array.from({ length: 14 }, () => Array(11).fill(null));
ahpRows[0][0] = 'AHP — MATRiks PERBANDINGAN DAN BOBOT';
ahpRows[2] = ['Kriteria', ...criteria, null, ...criteria, 'Bobot'];
for (let i = 0; i < 4; i++) ahpRows[3 + i] = [criteria[i], ...matrix[i], null, ...normalized[i], weights[i]];
ahpRows[7] = ['Jumlah kolom', ...colSums];
ahpRows[9][0] = 'Lambda maks (sesuai implementasi aplikasi)'; ahpRows[9][1] = lambda;
ahpRows[10][0] = 'CI'; ahpRows[10][1] = ci;
ahpRows[11][0] = 'RI (n=4)'; ahpRows[11][1] = 0.9;
ahpRows[12][0] = 'CR'; ahpRows[12][1] = cr;
ahpRows[13][0] = 'Status konsistensi'; ahpRows[13][1] = cr < 0.1 ? 'Konsisten (CR < 0,1)' : 'Perlu ditinjau (CR ≥ 0,1)';
const ahpSheet = addSheet('AHP', ahpRows, [34, 18, 18, 18, 18, 3, 18, 18, 18, 18, 14]);
for (let j = 0; j < 4; j++) {
  const col = String.fromCharCode(66 + j);
  putFormula(ahpSheet, `${col}8`, `=SUM(${col}4:${col}7)`, colSums[j]);
}
for (let i = 0; i < 4; i++) {
  for (let j = 0; j < 4; j++) {
    const col = String.fromCharCode(71 + j);
    const sourceCol = String.fromCharCode(66 + j);
    putFormula(ahpSheet, `${col}${4 + i}`, `=${sourceCol}${4 + i}/${sourceCol}$8`, normalized[i][j]);
  }
  putFormula(ahpSheet, `K${4 + i}`, `=AVERAGE(G${4 + i}:J${4 + i})`, weights[i]);
}
putFormula(ahpSheet, 'B10', '=SUMPRODUCT(B8:E8,K4:K7)', lambda);
putFormula(ahpSheet, 'B11', '=(B10-4)/(4-1)', ci);
ahpSheet.B12 = { t: 'n', v: 0.9 };
putFormula(ahpSheet, 'B13', '=B11/B12', cr);

const topsisRows = [['Nama', 'X: IPK', 'X: Penghasilan', 'X: Prestasi', 'X: Tanggungan', 'R: IPK', 'R: Penghasilan', 'R: Prestasi', 'R: Tanggungan', 'Y: IPK', 'Y: Penghasilan', 'Y: Prestasi', 'Y: Tanggungan', 'D+', 'D−', 'V', 'Ranking']];
for (let i = 0; i < data.length; i++) {
  const row = data[i];
  const ranked = results.find(item => item.id === row.id);
  topsisRows.push([row.nama, row.ipk, row.penghasilan, row.prestasi, row.tanggungan,
    ...normalizedDecision[i], ...weighted[i], ranked.dp, ranked.dm, ranked.v, ranked.rank]);
}
while (topsisRows.length < 21) topsisRows.push([]);
topsisRows[22] = ['A+ (ideal positif)', null, null, null, null, null, null, null, null, ...idealPositive];
topsisRows[23] = ['A− (ideal negatif)', null, null, null, null, null, null, null, null, ...idealNegative];
topsisRows[24] = ['Bobot AHP', null, null, null, null, null, null, null, null, ...weights];
const topsisSheet = addSheet('TOPSIS', topsisRows, [18, 13, 17, 15, 18, 13, 17, 15, 18, 13, 17, 15, 18, 13, 13, 13, 12]);
topsisSheet['!freeze'] = { xSplit: 1, ySplit: 1 };
for (let i = 0; i < data.length; i++) {
  const excelRow = i + 2;
  for (let j = 0; j < 4; j++) {
    const xCol = String.fromCharCode(66 + j);
    const rCol = String.fromCharCode(70 + j);
    const yCol = String.fromCharCode(74 + j);
    putFormula(topsisSheet, `${xCol}${excelRow}`, `=Data!${String.fromCharCode(67 + j)}${excelRow}`, data[i][fields[j]]);
    putFormula(topsisSheet, `${rCol}${excelRow}`, `=${xCol}${excelRow}/SQRT(SUMSQ(${xCol}$2:${xCol}$21))`, normalizedDecision[i][j]);
    putFormula(topsisSheet, `${yCol}${excelRow}`, `=${rCol}${excelRow}*AHP!$K$${4 + j}`, weighted[i][j]);
  }
  const ranked = results.find(item => item.id === data[i].id);
  putFormula(topsisSheet, `N${excelRow}`, `=SQRT(SUMXMY2(J${excelRow}:M${excelRow},$J$23:$M$23))`, ranked.dp);
  putFormula(topsisSheet, `O${excelRow}`, `=SQRT(SUMXMY2(J${excelRow}:M${excelRow},$J$24:$M$24))`, ranked.dm);
  putFormula(topsisSheet, `P${excelRow}`, `=O${excelRow}/(N${excelRow}+O${excelRow})`, ranked.v);
  putFormula(topsisSheet, `Q${excelRow}`, `=RANK.EQ(P${excelRow},$P$2:$P$21,0)`, ranked.rank);
}
for (let j = 0; j < 4; j++) {
  const col = String.fromCharCode(74 + j);
  const maxFormula = `=MAX(${col}$2:${col}$21)`;
  const minFormula = `=MIN(${col}$2:${col}$21)`;
  putFormula(topsisSheet, `${col}23`, benefit[j] ? maxFormula : minFormula, idealPositive[j]);
  putFormula(topsisSheet, `${col}24`, benefit[j] ? minFormula : maxFormula, idealNegative[j]);
  putFormula(topsisSheet, `${col}25`, `=AHP!$K$${4 + j}`, weights[j]);
}

const categories = ['LAYAK', 'DIPERTIMBANGKAN', 'TIDAK LAYAK'];
const validationRows = [['Kategori dataset', 'Jumlah alternatif', 'Rata-rata V TOPSIS', 'Makna']];
for (const category of categories) {
  const members = results.filter(row => row.kategori === category);
  const average = members.reduce((sum, row) => sum + row.v, 0) / (members.length || 1);
  validationRows.push([category, members.length, average, 'Deskriptif; bukan batas keputusan resmi dan bukan bukti akurasi klasifikasi.']);
}
validationRows.push(['Total', data.length, null, 'Data referensi Kaggle; validasi memerlukan label ground truth yang tervalidasi.']);
const validationSheet = addSheet('Validasi', validationRows, [26, 22, 24, 90]);
for (let i = 0; i < categories.length; i++) {
  const members = results.filter(row => row.kategori === categories[i]);
  const average = members.reduce((sum, row) => sum + row.v, 0) / members.length;
  putFormula(validationSheet, `B${i + 2}`, `=COUNTIF(Data!$H$2:$H$21,A${i + 2})`, members.length);
  putFormula(validationSheet, `C${i + 2}`, `=AVERAGEIF(Data!$H$2:$H$21,A${i + 2},TOPSIS!$P$2:$P$21)`, average);
}

for (const sheet of workbook.SheetNames.map(name => workbook.Sheets[name])) {
  sheet['!sheetView'] = [{ showGridLines: false }];
}
workbook.Workbook = { Views: [{ RTL: false }], CalcPr: { calcMode: 'auto', fullCalcOnLoad: true, forceFullCalc: true } };
const out = path.join(root, 'Perhitungan_Manual_AHP_TOPSIS_Revisi.xlsx');
XLSX.writeFile(workbook, out, { compression: true });
console.log(JSON.stringify({ output: out, alternatives: data.length, weights, lambda, ci, cr, topFive: results.slice(0, 5).map(({ rank, nama, dp, dm, v }) => ({ rank, nama, dp, dm, v })), averages: categories.map(category => ({ category, count: results.filter(row => row.kategori === category).length, averageV: results.filter(row => row.kategori === category).reduce((sum, row) => sum + row.v, 0) / results.filter(row => row.kategori === category).length })) }, null, 2));
