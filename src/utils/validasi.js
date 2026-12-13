/**
 * validasi.js - Validasi hasil Hybrid AHP–TOPSIS terhadap Dataset Acuan (Fuzzy)
 *
 * Pendekatan validasi:
 *  1. Rata-rata nilai V per kategori (LAYAK > DIPERTIMBANGKAN > TIDAK LAYAK)
 *  2. Korelasi Pearson antara nilai V (TOPSIS) dengan Nilai Fuzzy (dataset)
 *  3. Perbandingan peringkat TOPSIS terhadap peringkat Nilai Fuzzy dataset
 */

import { dataset } from '../data/dataset';
import { hasilTOPSIS } from './topsis';

/**
 * Korelasi Pearson antara dua array
 */
function korelasiPearson(x, y) {
  const n = x.length;
  if (n === 0) return 0;
  const meanX = x.reduce((a, b) => a + b, 0) / n;
  const meanY = y.reduce((a, b) => a + b, 0) / n;

  let pembilang = 0;
  let varX = 0;
  let varY = 0;

  for (let i = 0; i < n; i++) {
    const dx = x[i] - meanX;
    const dy = y[i] - meanY;
    pembilang += dx * dy;
    varX += dx * dx;
    varY += dy * dy;
  }

  const denom = Math.sqrt(varX * varY);
  return denom === 0 ? 0 : pembilang / denom;
}

/**
 * Menghitung validasi lengkap AHP–TOPSIS vs Dataset
 */
export function hitungValidasi(
  resTOPSIS = hasilTOPSIS,
  data      = dataset
) {
  // --- 1. Rata-rata V per kategori ---
  const kategoriList = ['LAYAK', 'DIPERTIMBANGKAN', 'TIDAK LAYAK'];
  const rataV = {};

  kategoriList.forEach(kat => {
    const filtered = resTOPSIS.hasil.filter(h => h.kategori === kat);
    rataV[kat] = filtered.length
      ? filtered.reduce((sum, h) => sum + h.v, 0) / filtered.length
      : 0;
  });

  // --- 2. Korelasi V dengan Nilai Fuzzy ---
  const arrV    = resTOPSIS.hasil.map(h => h.v);
  const arrFuzz = data.map(d => d.nilaiFuzzy || 0);
  const korelasi = korelasiPearson(arrV, arrFuzz);

  // --- 3. Peringkat Fuzzy dari dataset untuk perbandingan ---
  const fuzzySorted = [...data]
    .sort((a, b) => (b.nilaiFuzzy || 0) - (a.nilaiFuzzy || 0));
  const fuzzyRankMap = {};
  fuzzySorted.forEach((d, idx) => {
    fuzzyRankMap[d.id] = idx + 1;
  });

  const perbandingan = data.map((alt) => {
    const t = resTOPSIS.hasil.find(h => h.id === alt.id);
    const rankFuzzy = fuzzyRankMap[alt.id] || 0;
    return {
      id:         alt.id,
      nama:       alt.nama,
      rankTOPSIS: t ? t.rank : 0,
      rankFuzzy,
      selisih:    t ? Math.abs(t.rank - rankFuzzy) : 0,
      v:          t ? t.v : 0,
      kategori:   alt.kategori,
      nilaiFuzzy: alt.nilaiFuzzy || 0,
    };
  }).sort((a, b) => a.rankTOPSIS - b.rankTOPSIS);

  const selisihKecil = perbandingan.filter(p => p.selisih <= 3).length;

  return {
    rataV,
    korelasi,
    perbandingan,
    selisihKecil,
    total: data.length,
  };
}

export const hasilValidasi = hitungValidasi();
