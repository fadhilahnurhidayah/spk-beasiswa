import { GitBranch, BookOpen } from 'lucide-react';
import { SectionHeader } from '../components/ui';

const steps = {
  ahp: [
    { step: '1', judul: 'Susun matriks perbandingan', desc: 'Bandingkan setiap pasang kriteria dengan skala Saaty 1–9. Hasilnya matriks n×n yang simetris (a_ji = 1/a_ij).' },
    { step: '2', judul: 'Jumlah tiap kolom', desc: 'Tambahkan semua nilai dalam satu kolom untuk mendapatkan "jumlah kolom".' },
    { step: '3', judul: 'Normalisasi matriks', desc: 'Bagi setiap elemen dengan jumlah kolomnya. Ini membuat semua nilai dalam satu kolom berjumlah 1.' },
    { step: '4', judul: 'Hitung bobot (w)', desc: 'Bobot tiap kriteria = rata-rata dari baris ternormalisasi. Jumlah semua bobot = 1.' },
    { step: '5', judul: 'Uji konsistensi (CR)', desc: 'Hitung λmax → CI → CR. Jika CR < 0,10 maka penilaian konsisten dan bobot valid.' },
  ],
  topsis: [
    { step: '1', judul: 'Normalisasi Euclidean', desc: 'r_ij = x_ij / √(Σ x_ij²). Membuat semua nilai berada dalam skala yang sama tanpa satuan.' },
    { step: '2', judul: 'Normalisasi terbobot', desc: 'y_ij = w_j × r_ij. Kalikan dengan bobot AHP sehingga kriteria lebih penting punya pengaruh lebih besar.' },
    { step: '3', judul: 'Tentukan solusi ideal', desc: 'A⁺ (terbaik): MAX untuk benefit, MIN untuk cost. A⁻ (terburuk): sebaliknya. Ini adalah "titik acuan".' },
    { step: '4', judul: 'Hitung jarak Euclidean', desc: 'D⁺ = jarak dari tiap alternatif ke A⁺. D⁻ = jarak ke A⁻. Dihitung dengan rumus jarak Euclidean multidimensi.' },
    { step: '5', judul: 'Nilai preferensi V', desc: 'V = D⁻ / (D⁺ + D⁻). Nilai V mendekati 1 → alternatif sangat dekat A⁺. Nilai mendekati 0 → sangat jauh dari A⁺.' },
    { step: '6', judul: 'Ranking', desc: 'Urutkan V dari terbesar ke terkecil. V terbesar = peringkat 1 = kandidat penerima beasiswa terbaik.' },
  ],
};

function StepCard({ step, judul, desc }) {
  return (
    <div className="flex gap-4">
      <div className="shrink-0 w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
        {step}
      </div>
      <div>
        <p className="font-semibold text-gray-800 dark:text-slate-100 text-sm">{judul}</p>
        <p className="text-gray-600 dark:text-slate-400 text-sm mt-0.5">{desc}</p>
      </div>
    </div>
  );
}

export default function PageMetode() {
  return (
    <div className="p-6 space-y-8">
      <SectionHeader
        title="Cara Kerja & Metodologi"
        sub="Panduan lengkap metode Hybrid AHP–TOPSIS yang diimplementasikan dalam SPK ini"
      />

      {/* Overview */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-xl p-6">
        <h2 className="text-xl font-bold mb-2">Mengapa Hybrid AHP–TOPSIS?</h2>
        <p className="text-blue-100 text-sm leading-relaxed">
          Seleksi beasiswa adalah masalah <strong>Multi-Criteria Decision Making (MCDM)</strong>.
          Ada dua tantangan utama: (1) kriteria tidak sama pentingnya sehingga perlu bobot yang dapat
          dipertanggungjawabkan, dan (2) kriteria memiliki satuan dan arah berbeda (IPK ingin tinggi,
          penghasilan ingin rendah). <strong>AHP</strong> menjawab tantangan pertama,{' '}
          <strong>TOPSIS</strong> menjawab keduanya sekaligus.
        </p>
      </div>

      {/* Alur sistem */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-6">
        <h3 className="font-bold text-gray-800 dark:text-slate-100 mb-4 text-lg flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <span>Alur Sistem Hybrid (2 Metode)</span>
        </h3>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {[
            { label: '1. Data Mahasiswa\n(4 kriteria)', cls: 'bg-gray-100 dark:bg-slate-800 dark:text-slate-200' },
            { label: '→', cls: 'text-gray-400 dark:text-slate-500 text-xl font-bold' },
            { label: '2. Metode AHP\n(bobot kriteria)', cls: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' },
            { label: '→', cls: 'text-gray-400 dark:text-slate-500 text-xl font-bold' },
            { label: '3. Metode TOPSIS\n(ranking kandidat)', cls: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300' },
            { label: '→', cls: 'text-gray-400 dark:text-slate-500 text-xl font-bold' },
            { label: '4. Hasil & Rekomendasi\nPenerima Beasiswa', cls: 'bg-green-100 text-green-800 dark:bg-emerald-950/60 dark:text-emerald-300' },
          ].map((item, i) =>
            item.cls.includes('text-xl') ? (
              <span key={i} className={item.cls}>{item.label}</span>
            ) : (
              <div key={i} className={`${item.cls} rounded-lg px-3 py-2 text-center whitespace-pre-line font-medium text-xs`}>
                {item.label}
              </div>
            )
          )}
        </div>
      </div>

      {/* AHP */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-blue-600 text-white rounded-lg px-3 py-1 text-sm font-bold">AHP</div>
          <div>
            <h3 className="font-bold text-gray-800 dark:text-slate-100">Analytical Hierarchy Process</h3>
            <p className="text-xs text-gray-500 dark:text-slate-400">Thomas L. Saaty, 1980 — Menentukan bobot kriteria</p>
          </div>
        </div>
        <div className="space-y-4">
          {steps.ahp.map(s => <StepCard key={s.step} {...s} />)}
        </div>
        <div className="mt-5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/70 rounded-lg p-3 text-sm">
          <p className="font-semibold text-blue-800 dark:text-blue-300">Rumus kunci:</p>
          <ul className="text-blue-700 dark:text-blue-300 text-xs mt-1 space-y-1 ml-3 font-mono">
            <li>λmax = Σ (jumlah_kolom_j × bobot_j)</li>
            <li>CI = (λmax − n) / (n − 1)</li>
            <li>CR = CI / RI &nbsp; [RI untuk n=4 adalah 0,90]</li>
            <li>Konsisten jika CR &lt; 0,10</li>
          </ul>
        </div>
      </div>

      {/* TOPSIS */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-indigo-600 text-white rounded-lg px-3 py-1 text-sm font-bold">TOPSIS</div>
          <div>
            <h3 className="font-bold text-gray-800 dark:text-slate-100">Technique for Order Preference by Similarity to Ideal Solution</h3>
            <p className="text-xs text-gray-500 dark:text-slate-400">Hwang & Yoon, 1981 — Meranking alternatif</p>
          </div>
        </div>
        <div className="space-y-4">
          {steps.topsis.map(s => <StepCard key={s.step} {...s} />)}
        </div>
        <div className="mt-5 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/70 rounded-lg p-3 text-sm">
          <p className="font-semibold text-indigo-800 dark:text-indigo-300">Rumus kunci:</p>
          <ul className="text-indigo-700 dark:text-indigo-300 text-xs mt-1 space-y-1 ml-3 font-mono">
            <li>r_ij = x_ij / √(Σ x²_ij)      [normalisasi Euclidean]</li>
            <li>y_ij = w_j × r_ij               [normalisasi terbobot]</li>
            <li>D⁺ = √Σ(y_ij − A⁺_j)²          [jarak ke ideal positif]</li>
            <li>D⁻ = √Σ(y_ij − A⁻_j)²          [jarak ke ideal negatif]</li>
            <li>V  = D⁻ / (D⁺ + D⁻)            [nilai preferensi, 0–1]</li>
          </ul>
        </div>
      </div>

      {/* Referensi */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-6">
        <h3 className="font-bold text-gray-800 dark:text-slate-100 mb-3 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <span>Referensi</span>
        </h3>
        <ul className="text-sm text-gray-700 dark:text-slate-300 space-y-2">
          <li>Saaty, T. L. (1980). <em>The Analytic Hierarchy Process.</em> New York: McGraw-Hill.</li>
          <li>Hwang, C. L., & Yoon, K. (1981). <em>Multiple Attribute Decision Making.</em> Berlin: Springer-Verlag.</li>
          <li>Kusumadewi, S., et al. (2006). <em>Fuzzy Multi-Attribute Decision Making.</em> Yogyakarta: Graha Ilmu.</li>
          <li>Rajagukguk, J. <em>Data_Penerima_Beasiswa_Fuzzy.xlsx</em> [Dataset]. Kaggle, CC0 Public Domain.</li>
        </ul>
      </div>
    </div>
  );
}
