# Konsep Arsitektur & Fitur: Hall of Legacy (Prodi Teknik Informatika)

Konsep **Hall of Legacy** untuk Prodi Teknik Informatika ini sangat kuat—bukan sekadar repositori skripsi atau tugas akhir yang kaku, melainkan panggung *flexing* akademik dan portofolio hidup yang mendokumentasikan evolusi karya mahasiswa dari masa ke masa.

Agar platform ini terasa megah (sesuai nuansa *Hall of Legacy*), interaktif, dan memuaskan ego positif mahasiswa maupun dosen pembimbing, rancangan arsitektur fitur dan struktur halamannya dapat dipetakan sebagai berikut:

---

## 1. Identitas Visual & Konsep UX ("Museum Digital Futuristik")

* **Atmosfer:** *Dark mode* sebagai *default* dengan aksen emas/perak/neon tipis (nuansa galeri eksklusif / *trophy room*).
* **Hero Section:** Menampilkan *Counter* statistik *real-time* (Total Proyek, Baris Kode/Repo Terhubung, Total Apresiasi/Vote, Lulusan yang Berkarya) disertai *Spotlight Carousel* untuk karya-karya peraih gelar tertinggi.
* **Sub-branding Ruangan (Opsional):** Menggunakan istilah khusus untuk kategori prestisius, misalnya bagian khusus karya legendaris lintas angkatan dinamai **The Turathium** atau **Al-Khazna Vault**.

---

## 2. Struktur Menu Utama (Navigasi)

1. **The Grand Hall (Beranda):** *Curated showcase*, proyek paling banyak di-*vote* minggu ini, dan *timeline* evolusi teknologi prodi dari tahun ke tahun.
2. **Explore Vault (Katalog Proyek):** Halaman pencarian dan filter super cepat berdasarkan angkatan, jenis proyek, *tech stack*, dosen pembimbing, atau status (Live/Archived).
3. **Leaderboard & Nominations (Papan Peringkat):** Halaman khusus *flexing* klasemen berdasarkan jenjang dan kategori penghargaan.
4. **Tech Radar (Peta Teknologi):** Visualisasi data tren *tech stack* yang paling sering dipakai mahasiswa TI dari waktu ke waktu (misal: pergeseran dari PHP/MySQL ke Go/Rust/PyTorch).
5. **Creators & Mentors (Direktori):** Profil mahasiswa (kreator) dan dosen pembimbing beserta daftar "warisan" karya yang pernah mereka hasilkan.
6. **Submit Legacy:** Portal pengajuan karya bagi mahasiswa. Nama dosen pembimbing diisi sebagai teks bebas; semua dosen dapat memverifikasi seluruh pengajuan dan menetapkan keputusan publikasi. Penginisiasi (creator) proyek dapat memperbarui data proyeknya kapan saja dari halaman Proyek Saya; perubahan pada proyek yang sudah terbit mengembalikannya ke status menunggu verifikasi sehingga dosen memeriksa versi terbaru sebelum tampil publik lagi (vote dan penilaian pengguna tetap tersimpan), sedangkan dosen juga dapat membatalkan penerbitan proyek terbit (arsip/tidak tersedia/minta revisi) dengan catatan yang dikirim sebagai notifikasi ke pemilik. Moderator dapat melihat seluruh proyek dan mengoreksi metadata, tetapi tidak mengubah verifikasi atau keputusan publikasi dosen. Riwayat aktivitas mencatat pengajuan, revisi, keputusan dosen, dan koreksi metadata untuk ditampilkan pada panel terkait; mahasiswa mendapat notifikasi dalam aplikasi saat dosen mengambil keputusan.
7. **Legacy Timeline:** Rekam jejak karya berdasarkan semester dan tahun akademik, dari Semester 1 sampai proyek akhir.
8. **Cohort Journey:** Perjalanan satu angkatan dari awal masuk sampai lulus, lengkap dengan milestone proyek tiap semester.
9. **Technology Atlas:** Peta penggunaan teknologi berdasarkan tahun, bulan, bidang, angkatan, dan jenis proyek.

---

## 3. Anatomi Halaman Detail Proyek (Kebutuhan Informasi & *Flexing*)

Setiap proyek yang diklik akan membuka halaman pameran (*exhibition page*) yang memuat:

* **Visual Preview:** *Interactive embed* (jika web/3D), galeri *screenshot* resolusi tinggi, dan *embed* video demo singkat (YouTube/Loom).
* **Metadata Lengkap:**
  * **Jenis Proyek:** Skripsi/Tugas Akhir, Kerja Praktik, Proyek Mata Kuliah, Lomba (Gemastik/PKM), atau *Side Project* Mandiri.
  * **Tim & Pembimbing:** Nama pembuat (terhubung ke profil/LinkedIn/GitHub), angkatan, serta nama Dosen Pembimbing (bisa di-klik untuk melihat semua proyek bimbingannya).
  * **Tech Stack Badges:** Ikon interaktif bahasa pemrograman, *framework*, *database*, hingga *deployment tools*.
* **Akses Teknis:**
  * Tombol **Live Demo** (menuju aplikasi yang berjalan).
  * Tombol **Source Code** (menuju GitHub/GitLab, disertai statistik otomatis seperti jumlah *stars*, *commits*, dan bahasa dominan via GitHub API).
  * **Architecture / Schema Preview:** Tempat memajang diagram arsitektur sistem atau ERD (nilai plus untuk *flexing* teknis anak TI).
* **Tombol Apresiasi (Unlimited Vote):** Tombol interaktif (seperti *Clap* di Medium atau tombol *Hype/Respect*) yang bisa ditekan berkali-kali tanpa batas dengan animasi partikel yang memuaskan.

---

## 4. Halaman Rekam Jejak Akademik & Eksplorasi Waktu

### A. Legacy Timeline — Rekam Jejak per Semester

Halaman ini menjadi *timeline* utama seluruh karya mahasiswa. Pengunjung dapat memilih rentang waktu, lalu melihat perkembangan proyek dari Semester 1 tahun 2014 sampai tahun berjalan.

* **Mode tampilan:**
  * *Academic timeline*: Semester 1, Semester 2, dan semester antara per tahun akademik.
  * *Calendar view*: Distribusi proyek per bulan untuk melihat periode paling produktif.
  * *Milestone view*: Proyek pertama, proyek terbesar, lomba, KP, skripsi, dan karya yang masuk produksi.
* **Filter utama:** Tahun akademik, semester, angkatan, tingkat studi, program/konsentrasi, bidang teknologi, jenis proyek, platform, bahasa, framework, dan status publikasi.
* **Kartu ringkasan tiap periode:** jumlah proyek, jumlah mahasiswa aktif, teknologi teratas, platform terpopuler, serta proyek unggulan pada periode tersebut.
* **Perbandingan periode:** bandingkan Semester 1 tahun 2014 dengan Semester 1 tahun 2024, atau bandingkan dua semester/angkatan berdampingan.
* **Deep link:** setiap pilihan filter dapat dibagikan sebagai URL, misalnya `timeline?cohort=2019&from=semester-1&to=graduation`.

### B. Cohort Journey — Perjalanan Angkatan

Halaman ini berfokus pada satu angkatan, misalnya **Angkatan 2019**, dan menampilkan perjalanan mereka sejak Semester 1 hingga selesai.

* **Header angkatan:** tahun masuk, perkiraan tahun lulus, jumlah mahasiswa, jumlah karya, dan persentase mahasiswa dengan karya terverifikasi.
* **Swimlane per semester:** setiap baris mahasiswa atau tim, sedangkan setiap kolom mewakili semester/tahun akademik.
* **Milestone mahasiswa:** proyek mata kuliah, lomba, KP, skripsi, publikasi, produk yang dipakai pengguna, dan kontribusi open source.
* **Ringkasan perkembangan:** perubahan bidang, tingkat kompleksitas proyek, kolaborasi lintas angkatan, dan teknologi yang mulai digunakan.
* **Perbandingan angkatan:** pilih dua atau lebih angkatan untuk membandingkan produktivitas, kelulusan, adopsi teknologi, dan bidang yang ditekuni.

### C. Technology Atlas — Peta Penggunaan Teknologi

Technology Atlas menyajikan perubahan ekosistem teknologi prodi dalam bentuk grafik interaktif, bukan hanya daftar *tech stack*.

* **Tren waktu:** jumlah dan persentase penggunaan teknologi per tahun, semester, atau bulan.
* **Top teknologi per tahun dan bidang:** tampilkan peringkat bahasa, framework, database, platform, dan tools untuk bidang Web, Mobile, Desktop, Data/AI, Game, IoT/Embedded, Keamanan, dan Cloud/DevOps.
* **Adopsi dan umur teknologi:** tandai teknologi yang baru muncul, sedang naik, stabil, atau menurun; tampilkan proyek perintis yang pertama menggunakannya.
* **Relasi teknologi:** *heatmap* kombinasi bahasa-framework, framework-database, serta platform-deployment.
* **Drill-down:** klik teknologi seperti React, Laravel, Python, atau Flutter untuk melihat proyek, angkatan, semester, dan bidang yang menggunakannya.
* **Metric yang tersedia:** jumlah proyek, jumlah mahasiswa, persentase adopsi, pertumbuhan dari periode sebelumnya, dan jumlah proyek yang masih aktif.

### D. Insight & Statistik Periode

Setiap halaman waktu dapat menampilkan insight otomatis yang tetap dapat ditelusuri ke data sumber:

* “Framework paling banyak dipakai pada 2021 adalah Laravel.”
* “Mobile menjadi platform dengan pertumbuhan tertinggi pada Angkatan 2019.”
* “Semester 6 memiliki jumlah proyek terbanyak dalam lima tahun terakhir.”
* “Proyek Computer Vision pertama tercatat pada tahun tertentu.”

Insight harus menyertakan periode, filter yang aktif, dan tautan ke daftar proyek terkait agar tidak menjadi klaim tanpa bukti.

---

## 5. Taksonomi Proyek & Filter Eksplorasi

Satu proyek dapat memiliki lebih dari satu label pada setiap kelompok kategori. Pemisahan kategori ini membuat pencarian dan analitik tetap konsisten.

### A. Jenis Platform

* **Web:** landing page, web app, PWA, portal, dashboard.
* **Mobile:** Android, iOS, cross-platform, mobile game.
* **Desktop:** Windows, macOS, Linux, cross-platform.
* **Operating System & System Software:** OS, kernel, driver, CLI, compiler.
* **Library & Developer Tools:** library, SDK, API, package, plugin, CLI tool.
* **Embedded & IoT:** microcontroller, sensor, robotics, smart device.
* **Game & XR:** game, AR, VR, simulation.
* **Data & Infrastructure:** notebook, pipeline, model AI/ML, cloud service, DevOps.

### B. Jenis Penggunaan atau Produk

* Landing page, portfolio, blog/CMS, ecommerce, marketplace, booking/reservation, payment.
* Social/community, chat/collaboration, education/LMS, healthcare, finance, government/public service.
* Inventory/POS, ERP/CRM, analytics/dashboard, automation, search/recommendation.
* Game, multimedia, GIS/maps, IoT monitoring, cybersecurity, research/prototype.

### C. Stack Teknis

Simpan dimensi teknis secara terpisah agar teknologi dapat dianalisis lintas platform:

* Bahasa pemrograman.
* Framework dan library.
* Database dan storage.
* API/protocol.
* Hosting, cloud, container, dan deployment.
* Testing, CI/CD, observability, dan tools desain.

### D. Status Kode dan Akses Repositori

Setiap proyek wajib memiliki klasifikasi akses kode agar pengunjung mengetahui apakah implementasi dapat dipelajari atau digunakan ulang:

* **Open source:** source code dapat dilihat publik, dengan tautan repositori dan lisensi yang jelas.
* **Source available:** kode dapat dilihat melalui tautan atau permintaan akses, tetapi tidak selalu mengizinkan penggunaan ulang.
* **Private:** source code tidak dipublikasikan; hanya metadata, demo, dan dokumentasi yang ditampilkan.
* **Internal/Restricted:** kode hanya dapat diakses oleh pihak kampus, tim, klien, atau organisasi tertentu.
* **Unavailable:** repositori tidak tersedia atau sudah tidak dapat diakses.

Metadata kode yang dapat dicatat:

* URL repositori, platform repositori (GitHub/GitLab/Bitbucket/internal), nama organisasi, dan branch/tag rilis.
* Lisensi open source, tanggal pemeriksaan akses terakhir, serta status repositori aktif/arsip.
* Izin yang tersedia: lihat kode, fork, clone, kontribusi, atau tidak ada akses publik.
* Alasan pembatasan akses bila relevan, misalnya data sensitif, permintaan klien, atau kebijakan akademik.

Status akses harus ditampilkan sebagai badge pada kartu proyek dan halaman detail. Proyek private atau restricted tidak boleh membocorkan URL, source code, credential, dataset, atau screenshot bagian sistem yang bersifat rahasia.

### E. Metadata Akademik dan Status

* Tahun akademik, semester, angkatan, mata kuliah, tingkat studi, dan tanggal mulai/selesai.
* Jenis karya: proyek mata kuliah, KP, skripsi/tugas akhir, lomba, riset, side project, atau kontribusi open source.
* Bidang/domain, individu atau tim, dosen pembimbing, serta hubungan *built upon* dengan karya lain.
* Status: draft, menunggu verifikasi, perlu revisi, terbit, aktif, diarsipkan, atau tidak lagi dapat diakses.

---

## 6. Pola Navigasi dan Interaksi

* **Global filter bar:** filter tahun/semester, angkatan, bidang, platform, use case, dan teknologi tetap tersedia saat berpindah antara Timeline, Cohort Journey, Technology Atlas, dan Explore Vault.
* **Context panel:** panel samping menjelaskan jumlah hasil, definisi kategori, dan filter aktif; pengguna dapat menghapus filter satu per satu.
* **Breadcrumb eksplorasi:** `Technology Atlas > Web > React > Angkatan 2019 > Semester 6` memudahkan pengguna kembali ke konteks sebelumnya.
* **Synchronized views:** memilih satu titik pada grafik otomatis memperbarui daftar proyek dan kartu statistik tanpa kehilangan filter.
* **Empty state yang informatif:** jika periode belum memiliki data, tampilkan “belum ada karya terverifikasi” dan bukan grafik kosong atau angka nol yang menyesatkan.
* **Export dan share:** hasil timeline, tabel teknologi, dan perbandingan angkatan dapat diekspor sebagai CSV/gambar atau dibagikan melalui URL.
* **Aksesibilitas:** setiap grafik memiliki tampilan tabel, legenda yang jelas, navigasi keyboard, dan label teks untuk warna.

---

## 7. Sistem "Vote Tanpa Batas" & Mekanisme *Anti-Abuse*

Fitur *unlimited vote* sangat seru untuk mendongkrak *engagement* dan adu gengsi antar angkatan, namun tetap perlu dirancang cerdas agar tidak terasa *broken*:

* **Mekanisme *Clap / Hype*:** Setiap klik menambah skor apresiasi (+1). Bisa dibuat bertingkat berdasarkan durasi tahan tombol atau kecepatan klik (misal: 1-10 klik = *Like*, 50+ klik = *Super Respect*, 100+ klik = *Legend Status*).
* **Rate-Limiting Halus:** Tidak membatasi total *vote* per pengguna/perangkat, tetapi membatasi kecepatan klik per detik (misal maksimal 5-10 klik/detik) dan mewajibkan interaksi manusia (mencegah *auto-clicker script* sederhana merusak angka).
* **Real-Time Counter:** Menggunakan WebSocket atau *optimistic UI update* agar angka langsung melompat saat diklik beramai-ramai.

### A. Penamaan Ranking Berdasarkan Vote

Setiap proyek memperoleh gelar ranking berdasarkan total vote yang tervalidasi. Nama gelar ditampilkan pada kartu proyek, halaman detail, leaderboard, dan profil mahasiswa.

| Peringkat | Gelar | Kriteria awal |
|---|---|---|
| 1 | **Eternal Legend** | Peringkat #1 pada seluruh periode atau kategori |
| 2–3 | **Hall Champion** | Peringkat #2–3 pada seluruh periode atau kategori |
| 4–10 | **Grand Laureate** | Peringkat #4–10 pada seluruh periode atau kategori |
| 11–25 | **Iconic Legacy** | Peringkat #11–25 pada seluruh periode atau kategori |
| 26–50 | **Rising Legacy** | Peringkat #26–50 pada seluruh periode atau kategori |
| 51+ | **Featured Legacy** | Proyek yang memiliki vote tervalidasi dan masuk leaderboard |

Selain peringkat posisi, proyek dapat memperoleh tier vote agar pencapaian tetap terlihat meskipun jumlah data tiap periode berbeda:

* **Legendary:** minimal 1.000 vote.
* **Beloved:** 500–999 vote.
* **Respected:** 100–499 vote.
* **Noticed:** 25–99 vote.
* **First Applause:** 1–24 vote.

Ambang tier harus dapat dikonfigurasi oleh admin dan perubahan ambang tidak boleh menghapus histori vote. Label posisi (misalnya **Grand Laureate #7**) dan label tier (misalnya **Legendary**) ditampilkan terpisah agar ranking relatif dan pencapaian absolut tidak tercampur.

### B. Cakupan dan Aturan Ranking

* **Global ranking:** seluruh proyek terverifikasi sepanjang masa.
* **Period ranking:** berdasarkan tahun, bulan, semester, atau rentang tanggal.
* **Cohort ranking:** per angkatan, tingkat studi, atau kelompok mahasiswa.
* **Category ranking:** per platform, use case, bidang, bahasa, framework, dan status kode.
* Leaderboard harus menampilkan jumlah vote, periode, filter aktif, tanggal pembaruan, dan status verifikasi.
* Jika vote sama, gunakan *tie-break* berurutan: vote unik tervalidasi, jumlah apresiasi dalam periode aktif, tanggal publikasi lebih awal, lalu posisi bersama (*joint rank*) bila tetap sama.
* Vote dari proyek yang belum terverifikasi, terindikasi otomatis, atau melanggar aturan tidak dihitung dalam ranking publik.

---

## 9. Sistem Nominasi & Pemeringkatan Multi-Jenjang

Untuk mengakomodasi pengurutan di berbagai jenjang, database perlu memiliki atribut `angkatan` (tahun masuk), `tahun_lulus/rilis`, dan `jenjang_semester` (Semester Awal, Menengah, Tingkat Akhir/Skripsi, Alumni).

### C. Jenjang Pengurutan (Filter Klasemen)
* **All-Time Legends:** Seluruh proyek sepanjang sejarah prodi berdiri.
* **Per Angkatan (Cohort):** Misal *Top 10 Angkatan 2022 vs 2023*.
* **Per Tingkat/Jenjang:**
  * *Rookie Tier* (Mahasiswa Tahun 1–2 / Proyek Semester 1–4).
  * *Vanguard Tier* (Mahasiswa Tahun 3 / Proyek KP & Lomba).
  * *Masterpiece Tier* (Tugas Akhir / Skripsi).
  * *Hall of Alumni* (Karya alumni yang terus berkembang di industri).
* **Per Dosen Pembimbing:** Klasemen "Lab / Bimbingan Paling Produktif & Paling Banyak Di-vote".

### D. Kategori Nominasi (Otomatis dari Penilaian Pengguna)
Nominasi **tidak dipilih manual oleh moderator**. Sistem menghitungnya dari penilaian pengguna login pada halaman detail proyek (skala 1–5 per dimensi; satu akun satu penilaian per proyek dan dapat diubah; anggota tim proyek tidak boleh menilai proyeknya sendiri) serta dari vote tervalidasi:
* **The People's Choice (Most Voted):** Proyek dengan total *unlimited vote* tervalidasi tertinggi di antara proyek terbit (minimal 10 vote tervalidasi).
* **Most Complex Architecture:** Rata-rata penilaian pengguna pada dimensi arsitektur ≥ 4,0/5 dari minimal 3 penilai.
* **Best UI/UX & Craftsmanship:** Rata-rata penilaian dimensi UI/UX ≥ 4,0/5 dari minimal 3 penilai.
* **Most Forked / Open-Source Impact:** Rata-rata penilaian dimensi dampak & adopsi ≥ 4,0/5 dari minimal 3 penilai.
* **Production-Ready Award:** Rata-rata penilaian dimensi kesiapan produksi ≥ 4,0/5 dari minimal 3 penilai.
* **The Pioneer (First of Its Kind):** Rata-rata penilaian dimensi inovasi ≥ 4,0/5 dari minimal 3 penilai.

Setiap proyek yang memenuhi ambang memperoleh nominasinya; nominasi diperbarui otomatis setiap ada penilaian/vote baru dan hilang bila ambang tidak lagi terpenuhi. Moderator hanya dapat memantau daftar nominasi dan memicu hitung ulang, bukan memilih penerima. Nominasi kurasi manual lama ditandai `LEGACY_CURATED` dan tidak lagi ditampilkan ke publik.

---

## 10. Fitur Tambahan untuk Memaksimalkan Daya Tarik (*Gimmick* Positif)

* **Digital Certificate / Embeddable Badge:** Mahasiswa yang karyanya masuk ke *Hall of Legacy* (atau menang nominasi) mendapatkan *badge* khusus (SVG/Markdown) yang bisa mereka tempel di README GitHub atau profil LinkedIn mereka (misal: `Featured on Hall of Legacy - Top 1% AI Project`). Ini menjadi insentif besar agar mahasiswa mau mengisi data proyeknya dengan niat.
* **Citation & "Built Upon" Graph:** Jika proyek mahasiswa angkatan 2025 melanjutkan atau terinspirasi dari proyek angkatan 2022, ada fitur *lineage/tree* yang menghubungkan kedua proyek tersebut—menunjukkan makna *legacy* yang sesungguhnya.

### A. Git Badge Generator

Mahasiswa dapat membuat badge resmi untuk ditempel pada `README.md` repositori GitHub, GitLab, atau Bitbucket. Badge mengambil data dari proyek yang sudah terverifikasi di Hall of Legacy.

* **Jenis badge:**
  * Status keanggotaan Hall of Legacy.
  * Gelar vote, misalnya `Eternal Legend`, `Grand Laureate`, atau `Rising Legacy`.
  * Tier apresiasi, misalnya `Legendary`, `Beloved`, atau `Respected`.
  * Posisi leaderboard dan jumlah vote tervalidasi.
  * Tahun/semester, angkatan, platform, bidang, dan status open source.
  * Penghargaan khusus seperti `Best UI/UX`, `Production-Ready`, atau `Most Open-Source Impact`.
* **Format output:**
  * Markdown siap salin untuk README.
  * URL gambar SVG/PNG untuk penggunaan HTML atau profil eksternal.
  * HTML embed dengan atribut `alt`, tautan proyek, dan label aksesibilitas.
  * Preview langsung dengan pilihan tema gelap/terang dan warna aksen Hall of Legacy.
* **Badge dinamis:** URL badge menggunakan ID proyek atau slug publik, sehingga gelar, posisi, dan jumlah vote dapat diperbarui tanpa mengubah README.
* **Badge snapshot:** mahasiswa dapat mengunci versi badge pada tanggal tertentu untuk sertifikat atau dokumentasi historis.
* **Tautan validasi:** setiap badge mengarah ke halaman proyek resmi dan menampilkan status verifikasi, tanggal data terakhir, serta cakupan ranking.

### B. Alur Pembuatan Badge

1. Pemilik memilih proyek terverifikasi dan jenis badge.
2. Sistem menampilkan preview serta kode Markdown/HTML yang dapat disalin.
3. Sistem hanya mengizinkan klaim yang benar-benar dimiliki proyek tersebut.
4. Pemilik dapat mencabut badge atau mengganti badge aktif tanpa menghapus histori pencapaian.
5. Generator mencatat waktu penerbitan, versi template, dan proyek sumber untuk audit.

### C. Aturan Keamanan dan Ketersediaan

* Badge untuk proyek private, internal, atau restricted hanya menampilkan metadata yang diizinkan; badge tidak membuka source code atau URL repositori rahasia.
* Endpoint gambar harus memakai cache dan rate limit agar aman dipasang di README publik.
* SVG harus disanitasi dan tidak boleh memuat script, credential, tracking tersembunyi, atau konten eksternal yang tidak diperlukan.
* Badge harus tetap menampilkan status `unverified`, `archived`, atau `revoked` bila status proyek berubah.
* Jika layanan badge tidak tersedia, README tidak boleh rusak; gunakan URL gambar dengan `alt` text yang bermakna dan tautan fallback ke halaman proyek.

---

## 12. Referensi Desain & Eksplorasi UI

* [Dribbble - Open Source Website Inspirations](https://dribbble.com/search/open-source-website)
* [Rizwan Razzaq Portfolio](https://rizwanrazzaq.vercel.app/)
* [Frais Asghar Projects Showcase](https://fraisasghar.vercel.app/#projects)
* [Infinition Interactive Showcase](https://infinition.github.io/infinition/)
* [Portfolio UI 21 Projects Layout](https://portfolio-ui-21.vercel.app/projects)
* [Rock Hall](https://rockhall.com/)