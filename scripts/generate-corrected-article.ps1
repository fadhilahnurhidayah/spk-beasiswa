$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$destination = Join-Path (Get-Location) 'Artikel_SPK_Beasiswa_AHP_TOPSIS_Revisi.docx'
$temp = Join-Path ([IO.Path]::GetTempPath()) ('spk-article-' + [guid]::NewGuid().ToString('N'))
$null = New-Item -ItemType Directory -Path (Join-Path $temp '_rels') -Force
$null = New-Item -ItemType Directory -Path (Join-Path $temp 'word') -Force
$esc = { param($value) [System.Security.SecurityElement]::Escape([string]$value) }
$paragraph = {
  param([string]$text, [string]$kind = 'body')
  $safe = & $esc $text
  if ($kind -eq 'title') { return "<w:p><w:pPr><w:jc w:val='center'/><w:spacing w:after='180'/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val='32'/><w:color w:val='17365D'/></w:rPr><w:t xml:space='preserve'>$safe</w:t></w:r></w:p>" }
  if ($kind -eq 'subtitle') { return "<w:p><w:pPr><w:jc w:val='center'/><w:spacing w:after='260'/></w:pPr><w:r><w:rPr><w:i/><w:sz w:val='21'/><w:color w:val='666666'/></w:rPr><w:t xml:space='preserve'>$safe</w:t></w:r></w:p>" }
  if ($kind -eq 'h1') { return "<w:p><w:pPr><w:keepNext/><w:spacing w:before='240' w:after='100'/><w:outlineLvl w:val='0'/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val='26'/><w:color w:val='17365D'/></w:rPr><w:t xml:space='preserve'>$safe</w:t></w:r></w:p>" }
  if ($kind -eq 'h2') { return "<w:p><w:pPr><w:keepNext/><w:spacing w:before='160' w:after='60'/><w:outlineLvl w:val='1'/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val='23'/><w:color w:val='1F4E79'/></w:rPr><w:t xml:space='preserve'>$safe</w:t></w:r></w:p>" }
  return "<w:p><w:pPr><w:spacing w:after='100' w:line='280' w:lineRule='auto'/><w:jc w:val='both'/></w:pPr><w:r><w:rPr><w:sz w:val='21'/></w:rPr><w:t xml:space='preserve'>$safe</w:t></w:r></w:p>"
}
$table = {
  param([object[]]$rows)
  $xml = "<w:tbl><w:tblPr><w:tblBorders><w:top w:val='single' w:sz='6' w:color='A6B8C8'/><w:left w:val='single' w:sz='6' w:color='A6B8C8'/><w:bottom w:val='single' w:sz='6' w:color='A6B8C8'/><w:right w:val='single' w:sz='6' w:color='A6B8C8'/><w:insideH w:val='single' w:sz='4' w:color='D6E0E8'/><w:insideV w:val='single' w:sz='4' w:color='D6E0E8'/></w:tblBorders><w:tblCellMar><w:top w:w='80' w:type='dxa'/><w:bottom w:w='80' w:type='dxa'/><w:start w:w='100' w:type='dxa'/><w:end w:w='100' w:type='dxa'/></w:tblCellMar></w:tblPr>"
  foreach ($rowIndex in 0..($rows.Count - 1)) {
    $xml += '<w:tr>'
    foreach ($cell in $rows[$rowIndex]) {
      $safe = & $esc $cell
      if ($rowIndex -eq 0) { $xml += "<w:tc><w:tcPr><w:shd w:fill='DCE6F1'/></w:tcPr><w:p><w:r><w:rPr><w:b/><w:sz w:val='18'/></w:rPr><w:t xml:space='preserve'>$safe</w:t></w:r></w:p></w:tc>" }
      else { $xml += "<w:tc><w:p><w:r><w:rPr><w:sz w:val='18'/></w:rPr><w:t xml:space='preserve'>$safe</w:t></w:r></w:p></w:tc>" }
    }
    $xml += '</w:tr>'
  }
  return $xml + '</w:tbl>'
}
$body = @()
$body += (& $paragraph 'SISTEM PENDUKUNG KEPUTUSAN SELEKSI PENERIMA BEASISWA MENGGUNAKAN METODE AHP-TOPSIS' 'title')
$body += (& $paragraph 'Studi ilustratif pada 20 alternatif dalam dataset publik' 'subtitle')
$body += (& $paragraph 'Fadhilah Nurhidayah | Program Studi Teknik Informatika, Universitas Negeri Sultan Syarif Kasim Riau' 'subtitle')
$body += (& $paragraph 'ABSTRAK' 'h1')
$body += (& $paragraph 'Seleksi beasiswa merupakan masalah pengambilan keputusan multikriteria karena aspek akademik, kondisi ekonomi, prestasi, dan tanggungan keluarga memiliki arah serta tingkat kepentingan berbeda. Artikel ini menjelaskan implementasi Sistem Pendukung Keputusan (SPK) menggunakan Analytical Hierarchy Process (AHP) untuk pembobotan dan Technique for Order Preference by Similarity to Ideal Solution (TOPSIS) untuk perangkingan. Empat kriteria diterapkan pada 20 alternatif: IPK, penghasilan orang tua, prestasi, dan jumlah tanggungan. Bobot AHP yang diperoleh berturut-turut adalah 0,4824; 0,2718; 0,1575; dan 0,0883, dengan CR 0,0066. Hasil TOPSIS menempatkan Kurnia pada peringkat pertama dengan nilai preferensi 1,0000, diikuti Citra (0,9449) dan Putri (0,9303). Nilai prestasi pada dataset tersedia dalam rentang 45-95, tetapi sumber data tidak menjelaskan rubrik atau proses pembentukannya; oleh karena itu angka tersebut diperlakukan sebagai skor masukan yang belum terverifikasi, bukan jumlah sertifikat. Hasil merupakan urutan relatif dan bukan keputusan pemberian beasiswa otomatis.')
$body += (& $paragraph 'Kata kunci: SPK, beasiswa, AHP, TOPSIS, perangkingan' 'body')
$body += (& $paragraph '1. PENDAHULUAN' 'h1')
$body += (& $paragraph 'Penilaian calon penerima beasiswa perlu mempertimbangkan lebih dari satu aspek. IPK dan prestasi akademik/kemahasiswaan umumnya diharapkan tinggi, sementara penghasilan orang tua yang lebih rendah dapat menunjukkan kebutuhan bantuan yang lebih besar. Jumlah tanggungan juga dapat dipertimbangkan sebagai indikator beban keluarga. Karena kriteria mempunyai satuan berbeda dan sebagian berarah berlawanan, sistem perlu menormalkan data sebelum membandingkan alternatif.')
$body += (& $paragraph 'Penelitian ini mendemonstrasikan alur AHP-TOPSIS yang juga diterapkan pada aplikasi SPK. Tujuannya adalah menjelaskan bobot, langkah perhitungan, hasil pemeringkatan, dan batas interpretasi secara dapat direplikasi. Sistem membantu transparansi analisis; keputusan akhir tetap memerlukan verifikasi dokumen, kebijakan kuota, dan pertimbangan panitia.')
$body += (& $paragraph '2. METODE PENELITIAN' 'h1')
$body += (& $paragraph '2.1 Data dan kriteria' 'h2')
$body += (& $paragraph 'Data contoh berisi 20 alternatif dengan nama, IPK, penghasilan orang tua, prestasi, tanggungan, nilai fuzzy, dan kategori. Dataset aplikasi mengacu pada Data_Penerima_Beasiswa_Fuzzy.xlsx dari Kaggle (Junivan Rajagukguk). Dataset yang tersedia tidak menyertakan definisi operasional untuk semua kolom. IPK, penghasilan, prestasi, dan tanggungan menjadi input TOPSIS. Nilai fuzzy serta kategori tidak menjadi kriteria, melainkan hanya pembanding deskriptif agar tidak terjadi penghitungan ganda atas variabel yang sama.')
$body += (& $table @(
  @('Kode','Kriteria','Atribut','Makna pada model'),
  @('C1','IPK','Benefit','Nilai lebih tinggi lebih disukai'),
  @('C2','Penghasilan orang tua','Cost','Nilai lebih rendah lebih diprioritaskan; satuan dataset dinyatakan juta rupiah, periode tidak dicantumkan'),
  @('C3','Prestasi','Benefit','Skor dataset 0-100; arti/rubrik sumber tidak tersedia dan bukan jumlah sertifikat'),
  @('C4','Jumlah tanggungan','Benefit','Jumlah lebih besar diprioritaskan dalam asumsi model')
))
$body += (& $paragraph 'Tipe benefit/cost merupakan asumsi kebijakan yang perlu dikonfirmasi oleh penyelenggara beasiswa. Khusus prestasi, skor 0-100 tidak boleh ditafsirkan sebagai skor sertifikat tertentu tanpa rubrik. Untuk penerapan nyata, tetapkan aturan terdokumentasi -- misalnya tingkat kompetisi, relevansi, tahun, dan validitas bukti -- serta mekanisme verifikasi sebelum penilaian.')
$body += (& $paragraph '2.2 Pembobotan AHP' 'h2')
$body += (& $paragraph 'Perbandingan berpasangan menggunakan matriks Saaty pada urutan IPK, penghasilan, prestasi, dan tanggungan. Matriks yang digunakan sama dengan konfigurasi awal aplikasi:')
$body += (& $table @(
  @('Kriteria','IPK','Penghasilan','Prestasi','Tanggungan'),
  @('IPK','1','2','3','5'),
  @('Penghasilan','1/2','1','2','3'),
  @('Prestasi','1/3','1/2','1','2'),
  @('Tanggungan','1/5','1/3','1/2','1')
))
$body += (& $paragraph 'Kolom matriks dijumlahkan, setiap elemen dibagi jumlah kolomnya, lalu bobot diperoleh dari rata-rata setiap baris ternormalisasi. Implementasi aplikasi menghitung lambda_max dari jumlah kolom dikalikan bobot terkait, CI = (lambda_max - n)/(n - 1), dan CR = CI/RI. Untuk n = 4, RI = 0,90; matriks diterima sebagai konsisten jika CR < 0,10.')
$body += (& $table @(
  @('Kriteria','Bobot AHP'),
  @('IPK','0,4824'),
  @('Penghasilan orang tua','0,2718'),
  @('Prestasi','0,1575'),
  @('Jumlah tanggungan','0,0883')
))
$body += (& $paragraph 'Dengan presisi penuh pada perhitungan aplikasi, lambda_max = 4,0177498; CI = 0,0059166; CR = 0,0065740 (sekitar 0,0066). Nilai CR berada di bawah 0,10 sehingga matriks konsisten menurut ambang yang digunakan. Bobot ini berasal dari matriks penilaian yang ditetapkan untuk demonstrasi, bukan hasil survei pakar yang telah divalidasi.')
$body += (& $paragraph '2.3 Perangkingan TOPSIS' 'h2')
$body += (& $paragraph 'Matriks keputusan X disusun dari 20 alternatif dan empat kriteria. Normalisasi Euclidean dilakukan dengan r_ij = x_ij / sqrt(sum_i x_ij^2), lalu normalisasi terbobot y_ij = w_j * r_ij. Solusi ideal positif memilih maksimum untuk benefit dan minimum untuk cost; solusi ideal negatif berlaku sebaliknya. Jarak Euclidean ke kedua solusi dihitung sebagai D+ dan D-. Nilai preferensi V_i = D-_i/(D+_i + D-_i), dan alternatif diurutkan dari V terbesar.')
$body += (& $paragraph '3. HASIL DAN PEMBAHASAN' 'h1')
$body += (& $paragraph 'Tabel berikut memperlihatkan lima hasil teratas yang dihitung dari dataset awal dan matriks AHP di atas. Karena Kurnia memiliki nilai tertinggi pada seluruh kriteria benefit dan nilai terendah pada kriteria cost dalam sampel ini, alternatif tersebut berimpit dengan solusi ideal positif dan memperoleh V = 1,0000.')
$body += (& $table @(
  @('Peringkat','Alternatif','D+','D-','V'),
  @('1','Kurnia','0,0000','0,1393','1,0000'),
  @('2','Citra','0,0078','0,1333','0,9449'),
  @('3','Putri','0,0098','0,1305','0,9303'),
  @('4','Hani','0,0162','0,1265','0,8864'),
  @('5','Andi','0,0188','0,1228','0,8672')
))
$body += (& $paragraph 'Pengecekan deskriptif terhadap kategori bawaan menghasilkan rata-rata V sekitar 0,8797 untuk kelompok Layak (8 alternatif), 0,6392 untuk Dipertimbangkan (6), dan 0,2906 untuk Tidak Layak (6). Urutan rata-rata ini sejalan dengan label referensi pada sampel, tetapi bukan pengukuran akurasi klasifikasi: label tidak dijelaskan sebagai ground truth independen, jumlah data kecil, dan skor TOPSIS tidak membentuk label tersebut. Aplikasi menghitung peringkat; kategori pada data tetap merupakan label bawaan/manual. Karena itu, istilah kategori sebaiknya dipertahankan untuk validasi, sedangkan rekomendasi resmi memerlukan ambang atau kuota yang ditetapkan panitia.')
$body += (& $paragraph '4. KESIMPULAN' 'h1')
$body += (& $paragraph 'Implementasi AHP-TOPSIS menggunakan empat kriteria dan menempatkan IPK sebagai kriteria berbobot terbesar (0,4824), disusul penghasilan orang tua (0,2718), prestasi (0,1575), dan tanggungan (0,0883). Matriks perbandingan memiliki CR 0,0066 sehingga lolos uji konsistensi yang digunakan. Pada 20 data contoh, Kurnia, Citra, dan Putri menjadi tiga alternatif dengan nilai preferensi tertinggi. Hasil ini merupakan rekomendasi relatif pada data yang tersedia, bukan keputusan final atau jaminan kelayakan.')
$body += (& $paragraph 'Keterbatasan utama adalah tidak adanya dokumentasi sumber mengenai rubrik prestasi, periode penghasilan, serta asal/definisi label dan nilai fuzzy. Bobot juga berasal dari asumsi matriks dan belum dikonfirmasi pengambil keputusan. Penelitian lanjutan perlu memvalidasi definisi kriteria bersama panitia, menguji data nyata yang terverifikasi, menetapkan kuota dan aturan kelayakan, serta melakukan analisis sensitivitas bobot.')
$body += (& $paragraph 'DAFTAR PUSTAKA' 'h1')
$body += (& $paragraph 'Saaty, T. L. (1980). The Analytic Hierarchy Process. McGraw-Hill.' 'body')
$body += (& $paragraph 'Hwang, C.-L., & Yoon, K. (1981). Multiple Attribute Decision Making: Methods and Applications. Springer.' 'body')
$body += (& $paragraph 'Rajagukguk, J. (t.t.). Data_Penerima_Beasiswa_Fuzzy.xlsx [Dataset]. Kaggle. https://www.kaggle.com/datasets/junivanrajagukguk/data-penerima-beasiswa-fuzzy-xlsx. Definisi kolom dan rubrik prestasi tidak disediakan dalam berkas dataset yang digunakan.' 'body')
$body += (& $paragraph 'LAMPIRAN: RINGKASAN PERHITUNGAN MANUAL' 'h1')
$body += (& $paragraph 'File Perhitungan_Manual_AHP_TOPSIS_Revisi.xlsx menyertakan lembar Data, AHP, TOPSIS, Validasi, dan Petunjuk. Rumus lembar TOPSIS menggunakan normalisasi Euclidean, bobot AHP, solusi ideal benefit/cost, jarak Euclidean, V, dan ranking. Pada Excel berbahasa Indonesia, pemisah argumen rumus dapat perlu diganti dari koma menjadi titik koma. Jika input diubah, pastikan formula dihitung ulang oleh aplikasi spreadsheet.')
$body += (& $paragraph 'Catatan editorial: afiliasi dan identitas penulis pada dokumen sumber sebaiknya diperiksa kembali sebelum artikel dikumpulkan; dokumen sumber memuat NIM yang sama pada dua nama penulis dan identitas dosen yang belum lengkap.' 'body')

$document = "<?xml version='1.0' encoding='UTF-8' standalone='yes'?><w:document xmlns:w='http://schemas.openxmlformats.org/wordprocessingml/2006/main' xmlns:r='http://schemas.openxmlformats.org/officeDocument/2006/relationships'><w:body>$($body -join '')<w:sectPr><w:pgSz w:w='11906' w:h='16838'/><w:pgMar w:top='1134' w:right='1134' w:bottom='1134' w:left='1134' w:header='567' w:footer='567' w:gutter='0'/></w:sectPr></w:body></w:document>"
$contentTypes = "<?xml version='1.0' encoding='UTF-8' standalone='yes'?><Types xmlns='http://schemas.openxmlformats.org/package/2006/content-types'><Default Extension='rels' ContentType='application/vnd.openxmlformats-package.relationships+xml'/><Default Extension='xml' ContentType='application/xml'/><Override PartName='/word/document.xml' ContentType='application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml'/></Types>"
$rels = "<?xml version='1.0' encoding='UTF-8' standalone='yes'?><Relationships xmlns='http://schemas.openxmlformats.org/package/2006/relationships'><Relationship Id='rId1' Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument' Target='word/document.xml'/></Relationships>"
if (Test-Path $destination) { Remove-Item $destination -Force }
$fileStream = [IO.File]::Open($destination, [IO.FileMode]::CreateNew)
$archive = [IO.Compression.ZipArchive]::new($fileStream, [IO.Compression.ZipArchiveMode]::Create)
foreach ($item in @(
  @{ Name = '[Content_Types].xml'; Content = $contentTypes },
  @{ Name = '_rels/.rels'; Content = $rels },
  @{ Name = 'word/document.xml'; Content = $document }
)) {
  $entry = $archive.CreateEntry($item.Name)
  $stream = $entry.Open()
  $bytes = [Text.UTF8Encoding]::new($false).GetBytes($item.Content)
  $stream.Write($bytes, 0, $bytes.Length)
  $stream.Dispose()
}
$archive.Dispose()
$fileStream.Dispose()
Remove-Item $temp -Recurse -Force
Write-Output "Created $destination"
