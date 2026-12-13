/**
 * ahp.js - Mesin perhitungan AHP (Analytical Hierarchy Process)
 * 
 * Metode AHP (Thomas L. Saaty, 1980) digunakan untuk menentukan
 * bobot setiap kriteria berdasarkan perbandingan berpasangan.
 *
 * Skala Saaty 1-9:
 *  1 = Sama penting
 *  3 = Sedikit lebih penting
 *  5 = Lebih penting
 *  7 = Sangat lebih penting
 *  9 = Mutlak lebih penting
 *  2,4,6,8 = Nilai antara
 *
 * Langkah:
 *  1. Susun matriks perbandingan berpasangan
 *  2. Jumlahkan tiap kolom
 *  3. Normalisasi (bagi tiap elemen dengan jumlah kolomnya)
 *  4. Bobot = rata-rata tiap baris
 *  5. Hitung λmax, CI, CR
 */

// Matriks perbandingan berpasangan dari artikel
// Urutan: [IPK, Penghasilan, Prestasi, Tanggungan]
export const matriksPerbandingan = [
  [1,     2,     3,     5],     // IPK
  [1/2,   1,     2,     3],     // Penghasilan
  [1/3,   1/2,   1,     2],     // Prestasi
  [1/5,   1/3,   1/2,   1],     // Tanggungan
];

// RI (Random Index) untuk n=1..10
// Sumber: Saaty (1980)
const RI_TABLE = {
  1: 0.00, 2: 0.00, 3: 0.58, 4: 0.90,
  5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49
};

/**
 * Menghitung seluruh tahap AHP dari matriks perbandingan berpasangan
 * @param {number[][]} matriks - Matriks nxn perbandingan berpasangan
 * @returns {object} Hasil lengkap AHP
 */
export function hitungAHP(matriks = matriksPerbandingan) {
  const n = matriks.length;

  // --- LANGKAH 1: Jumlahkan tiap kolom ---
  const jumlahKolom = Array(n).fill(0);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      jumlahKolom[j] += matriks[i][j];
    }
  }

  // --- LANGKAH 2: Normalisasi matriks ---
  const matriksNorm = matriks.map(row =>
    row.map((val, j) => val / jumlahKolom[j])
  );

  // --- LANGKAH 3: Bobot = rata-rata tiap baris ---
  const bobot = matriksNorm.map(row =>
    row.reduce((sum, val) => sum + val, 0) / n
  );

  // --- LANGKAH 4: Hitung λmax ---
  // λmax = Σ (jumlah kolom ke-j × bobot ke-j)
  const lambdaMax = jumlahKolom.reduce((sum, jk, j) => sum + jk * bobot[j], 0);

  // --- LANGKAH 5: Consistency Index & Ratio ---
  const CI = (lambdaMax - n) / (n - 1);
  const RI = RI_TABLE[n] || 0.90;
  const CR = RI === 0 ? 0 : CI / RI;
  const konsisten = CR < 0.1;

  return {
    n,
    matriks,
    jumlahKolom,
    matriksNorm,
    bobot,         // [w_IPK, w_Penghasilan, w_Prestasi, w_Tanggungan]
    lambdaMax,
    CI,
    RI,
    CR,
    konsisten,
  };
}

// Ekspor hasil default (dari matriks artikel)
export const hasilAHP = hitungAHP(matriksPerbandingan);
