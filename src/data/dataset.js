// Dataset dari Kaggle: Data_Penerima_Beasiswa_Fuzzy.xlsx
// Sumber: Junivan Rajagukguk (Kaggle) - CC0 Public Domain

export const dataset = [
  { id: 1,  nama: "Andi",   ipk: 3.80, penghasilan: 2.5,  prestasi: 85, tanggungan: 4, nilaiFuzzy: 82.5,  kategori: "LAYAK" },
  { id: 2,  nama: "Budi",   ipk: 2.80, penghasilan: 8.0,  prestasi: 60, tanggungan: 1, nilaiFuzzy: 30.2,  kategori: "TIDAK LAYAK" },
  { id: 3,  nama: "Citra",  ipk: 3.90, penghasilan: 1.5,  prestasi: 90, tanggungan: 5, nilaiFuzzy: 85.0,  kategori: "LAYAK" },
  { id: 4,  nama: "Dedi",   ipk: 2.50, penghasilan: 12.0, prestasi: 50, tanggungan: 3, nilaiFuzzy: 20.0,  kategori: "TIDAK LAYAK" },
  { id: 5,  nama: "Eka",    ipk: 3.50, penghasilan: 3.0,  prestasi: 80, tanggungan: 3, nilaiFuzzy: 78.4,  kategori: "LAYAK" },
  { id: 6,  nama: "Fajar",  ipk: 3.20, penghasilan: 6.0,  prestasi: 70, tanggungan: 2, nilaiFuzzy: 55.0,  kategori: "DIPERTIMBANGKAN" },
  { id: 7,  nama: "Gita",   ipk: 2.90, penghasilan: 4.5,  prestasi: 65, tanggungan: 4, nilaiFuzzy: 52.3,  kategori: "DIPERTIMBANGKAN" },
  { id: 8,  nama: "Hani",   ipk: 3.75, penghasilan: 2.0,  prestasi: 88, tanggungan: 4, nilaiFuzzy: 83.1,  kategori: "LAYAK" },
  { id: 9,  nama: "Indra",  ipk: 3.10, penghasilan: 5.5,  prestasi: 75, tanggungan: 3, nilaiFuzzy: 55.0,  kategori: "DIPERTIMBANGKAN" },
  { id: 10, nama: "Joko",   ipk: 2.40, penghasilan: 15.0, prestasi: 45, tanggungan: 2, nilaiFuzzy: 15.5,  kategori: "TIDAK LAYAK" },
  { id: 11, nama: "Kurnia", ipk: 3.95, penghasilan: 1.0,  prestasi: 95, tanggungan: 6, nilaiFuzzy: 88.2,  kategori: "LAYAK" },
  { id: 12, nama: "Lani",   ipk: 3.40, penghasilan: 4.0,  prestasi: 72, tanggungan: 3, nilaiFuzzy: 55.0,  kategori: "DIPERTIMBANGKAN" },
  { id: 13, nama: "Miko",   ipk: 2.70, penghasilan: 9.5,  prestasi: 55, tanggungan: 2, nilaiFuzzy: 22.4,  kategori: "TIDAK LAYAK" },
  { id: 14, nama: "Nana",   ipk: 3.65, penghasilan: 3.5,  prestasi: 82, tanggungan: 4, nilaiFuzzy: 79.8,  kategori: "LAYAK" },
  { id: 15, nama: "Oki",    ipk: 3.00, penghasilan: 7.0,  prestasi: 68, tanggungan: 2, nilaiFuzzy: 48.2,  kategori: "DIPERTIMBANGKAN" },
  { id: 16, nama: "Putri",  ipk: 3.85, penghasilan: 1.8,  prestasi: 92, tanggungan: 5, nilaiFuzzy: 86.5,  kategori: "LAYAK" },
  { id: 17, nama: "Qori",   ipk: 2.60, penghasilan: 11.0, prestasi: 48, tanggungan: 3, nilaiFuzzy: 18.2,  kategori: "TIDAK LAYAK" },
  { id: 18, nama: "Rian",   ipk: 3.30, penghasilan: 5.0,  prestasi: 78, tanggungan: 4, nilaiFuzzy: 58.4,  kategori: "DIPERTIMBANGKAN" },
  { id: 19, nama: "Siska",  ipk: 3.55, penghasilan: 2.8,  prestasi: 85, tanggungan: 3, nilaiFuzzy: 80.1,  kategori: "LAYAK" },
  { id: 20, nama: "Tono",   ipk: 2.85, penghasilan: 8.5,  prestasi: 62, tanggungan: 2, nilaiFuzzy: 28.5,  kategori: "TIDAK LAYAK" },
];

// Kriteria dan jenisnya
export const kriteria = [
  { kode: "C1", nama: "IPK",                 jenis: "benefit", field: "ipk",         satuan: "",      keterangan: "Makin tinggi makin baik" },
  { kode: "C2", nama: "Penghasilan Ortu",    jenis: "cost",    field: "penghasilan",  satuan: "Juta",  keterangan: "Makin rendah makin diprioritaskan" },
  { kode: "C3", nama: "Prestasi",            jenis: "benefit", field: "prestasi",     satuan: "",      keterangan: "Makin tinggi makin baik" },
  { kode: "C4", nama: "Jumlah Tanggungan",   jenis: "benefit", field: "tanggungan",   satuan: "Orang", keterangan: "Makin banyak makin diprioritaskan" },
];
