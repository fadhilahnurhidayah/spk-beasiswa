/**
 * topsis.js - Mesin perhitungan TOPSIS
 * 
 * TOPSIS (Technique for Order Preference by Similarity to Ideal Solution)
 * dikembangkan oleh Hwang dan Yoon (1981).
 *
 * Prinsip: Alternatif terbaik adalah yang paling DEKAT dengan
 * Solusi Ideal Positif (A⁺) dan paling JAUH dari Solusi Ideal Negatif (A⁻).
 *
 * Langkah:
 *  1. Normalisasi matriks keputusan: r_ij = x_ij / √(Σ x_ij²)
 *  2. Normalisasi terbobot: y_ij = w_j × r_ij
 *  3. Tentukan A⁺ dan A⁻
 *     - Benefit: A⁺ = MAX, A⁻ = MIN
 *     - Cost:    A⁺ = MIN, A⁻ = MAX
 *  4. Hitung jarak Euclidean:
 *     D⁺(i) = √Σ(y_ij - A⁺_j)²
 *     D⁻(i) = √Σ(y_ij - A⁻_j)²
 *  5. Nilai preferensi: V(i) = D⁻(i) / (D⁺(i) + D⁻(i))
 *  6. Ranking: Urut V dari terbesar ke terkecil
 */

import { dataset, kriteria } from '../data/dataset';
import { hasilAHP } from './ahp';

/**
 * Menghitung TOPSIS untuk seluruh dataset
 * @param {object[]} data - Array alternatif
 * @param {object[]} krit - Array kriteria dengan field & jenis
 * @param {number[]} bobot - Array bobot dari AHP
 * @returns {object} Hasil lengkap TOPSIS
 */
export function hitungTOPSIS(data = dataset, krit = kriteria, bobot = hasilAHP.bobot) {
  const n = data.length;      // jumlah alternatif
  const m = krit.length;      // jumlah kriteria

  // --- LANGKAH 1: Susun matriks keputusan ---
  // matriksX[i][j] = nilai alternatif i pada kriteria j
  const matriksX = data.map(alt =>
    krit.map(k => alt[k.field])
  );

  // --- LANGKAH 2: Normalisasi (Euclidean) ---
  // r_ij = x_ij / √(Σ x_ij²)
  const akarSumKuadrat = Array(m).fill(0).map((_, j) => {
    const sumSq = matriksX.reduce((acc, row) => acc + row[j] ** 2, 0);
    return Math.sqrt(sumSq);
  });

  const matriksR = matriksX.map(row =>
    row.map((val, j) => val / akarSumKuadrat[j])
  );

  // --- LANGKAH 3: Normalisasi terbobot ---
  // y_ij = w_j × r_ij
  const matriksY = matriksR.map(row =>
    row.map((val, j) => val * bobot[j])
  );

  // --- LANGKAH 4: Solusi Ideal Positif (A⁺) & Negatif (A⁻) ---
  const idealPositif = krit.map((k, j) => {
    const nilaiKolom = matriksY.map(row => row[j]);
    return k.jenis === 'benefit'
      ? Math.max(...nilaiKolom)   // benefit → MAX
      : Math.min(...nilaiKolom);  // cost    → MIN
  });

  const idealNegatif = krit.map((k, j) => {
    const nilaiKolom = matriksY.map(row => row[j]);
    return k.jenis === 'benefit'
      ? Math.min(...nilaiKolom)   // benefit → MIN
      : Math.max(...nilaiKolom);  // cost    → MAX
  });

  // --- LANGKAH 5: Jarak Euclidean ---
  const jarakPositif = matriksY.map(row => {
    const sumSq = row.reduce((acc, val, j) => acc + (val - idealPositif[j]) ** 2, 0);
    return Math.sqrt(sumSq);
  });

  const jarakNegatif = matriksY.map(row => {
    const sumSq = row.reduce((acc, val, j) => acc + (val - idealNegatif[j]) ** 2, 0);
    return Math.sqrt(sumSq);
  });

  // --- LANGKAH 6: Nilai Preferensi V ---
  // V(i) = D⁻(i) / (D⁺(i) + D⁻(i))
  const nilaiV = jarakPositif.map((dp, i) => {
    const dm = jarakNegatif[i];
    return dm / (dp + dm);
  });

  // --- LANGKAH 7: Ranking (1 = terbaik) ---
  const sortedV = [...nilaiV].sort((a, b) => b - a);
  const ranking = nilaiV.map(v => sortedV.indexOf(v) + 1);

  // Susun hasil per alternatif
  const hasil = data.map((alt, i) => ({
    ...alt,
    r: matriksR[i],       // normalisasi
    y: matriksY[i],       // terbobot
    dp: jarakPositif[i],  // D⁺
    dm: jarakNegatif[i],  // D⁻
    v: nilaiV[i],         // nilai preferensi
    rank: ranking[i],
  }));

  // Urutkan berdasarkan ranking
  const hasilUrut = [...hasil].sort((a, b) => a.rank - b.rank);

  return {
    matriksX,
    akarSumKuadrat,
    matriksR,
    matriksY,
    idealPositif,
    idealNegatif,
    jarakPositif,
    jarakNegatif,
    nilaiV,
    ranking,
    hasil,
    hasilUrut,
    bobot,
  };
}

export const hasilTOPSIS = hitungTOPSIS();
