# PRD — LancarBaca

**Versi:** 1.1 (22 Des 2026) · v1.0 disetujui 21 Des 2026
**Perubahan v1.1:** F10 gamifikasi, F11 laporan orang tua, F12 Pojok Baca (opsional), keputusan D6–D7, rincian U1–U10 (§16.2), jadwal diperbarui
**Sumber:** `Proposal/Proposal_LancarBaca.docx`, `Proposal/HANDOFF_LancarBaca.md`, `Proposal/HANDOFF_Tambahan_Fitur.md`, `Proposal/arsitektur_lancarbaca.png`
**Tim:** Dak Lemak Eror (Achmad Faiz Yudha Ramadhan, Wasilah Maulia) · Pembimbing: Ahmad Farisi, M.Kom.

---

## 1. Ringkasan

LancarBaca adalah aplikasi web untuk asesmen kelancaran membaca nyaring (ORF) siswa SD berbahasa Indonesia. Siswa membaca teks selama 60 detik di depan perangkat bermikrofon; aplikasi mendengarkan lewat Web Speech API (`id-ID`), menyorot tiap kata secara langsung (benar/salah/terlewat), lalu menghitung **KCPM** (kata benar per menit) dan **akurasi**. Guru dapat mengoreksi label kata sebelum menyimpan, dan memantau perkembangan lewat dasbor kelas dan riwayat siswa.

Dibuat untuk **IT Competition 2026 (HIMATIF Polindra), cabang Web Development, subtema Pendidikan dan Literasi.**

## 2. Masalah

1. Tes kelancaran membaca manual dilakukan satu per satu dengan stopwatch dan lembar coretan; untuk 30 siswa bisa lebih dari satu jam pelajaran, dan skornya bergantung pada ketelitian penilai.
2. Hasil di kertas sulit diolah menjadi rekam jejak, sehingga siswa yang tertinggal dan efek intervensi sulit terlihat.
3. Siswa tidak langsung tahu kata mana yang salah atau terlewat.
4. ASR sudah terbukti layak untuk ORF di bahasa lain (Henkel dkk. 2025, r = 0,98 dengan penilai ahli), tetapi belum ada alat web siap pakai untuk teks berbahasa Indonesia.

## 3. Tujuan dan ukuran keberhasilan

### 3.1 Tujuan produk
- Guru dapat menjalankan asesmen satu siswa dalam ±2 menit (pilih siswa → baca 60 detik → periksa → simpan).
- Skor otomatis dapat dijelaskan dan dikoreksi guru; server selalu menjadi sumber kebenaran skor.
- Data anak minimal dan terlindungi (tanpa akun siswa, tanpa rekaman audio, RLS per guru).
- Siswa melihat kemajuannya sendiri dengan cara yang menyenangkan, tanpa dibandingkan dengan teman (F10).
- Orang tua dapat mengikuti perkembangan anaknya tanpa membuat akun (F11).

### 3.2 Tujuan lomba (bobot penilaian penyisihan)
| Kriteria | Bobot | Cara PRD ini menjawabnya |
|---|---|---|
| Fungsionalitas | 30% | Alur demo P0 berjalan mulus tanpa error di produksi (Vercel + Chrome desktop & Android) |
| Tema & Problem Solving | 20% | Landing page menjelaskan masalah literasi + data; target KCPM berbasis rujukan |
| UI/UX | 20% | Desain konsisten, ramah anak di layar baca, responsif ponsel, aksesibel (penanda selain warna) |
| Kualitas Kode | 20% | TypeScript ketat, modul penilaian murni + ≥10 uji Vitest, RLS, README lengkap |
| Kreativitas | 10% | Sorotan kata real-time, koreksi guru dengan klik kata, grafik dengan garis target, bintang dan lencana kemajuan pribadi, laporan orang tua lewat tautan |

### 3.3 Kriteria "selesai" untuk pengumpulan (28 Des 2026)
- Website live di Vercel, akun demo juri berfungsi, data contoh terisi.
- Repo GitHub publik dengan README sesuai §12.
- Video demo YouTube.
- Tangkapan layar Gambar 5.1–5.6 dan Tabel 5.1 terisi untuk proposal; Gambar 5.7–5.8 dan tiga skenario baru bila F10–F11 ter-deploy.

## 4. Pengguna

| Peran | Akun | Kebutuhan |
|---|---|---|
| **Guru** (utama) | Ya, email + kata sandi | Kelola kelas/siswa, pilih teks, jalankan sesi, koreksi, pantau perkembangan |
| **Siswa** | Tidak | Membaca teks besar yang mudah dibaca; melihat kata mana yang perlu dilatih |
| **Orang tua/wali** | Tidak | Membaca laporan satu anak di ponsel lewat tautan dari guru (F11) |
| **Kepala sekolah** | Tidak (MVP) | Membaca rekap — lewat akun guru dan ekspor CSV |

Prioritas jenjang: kelas 2–4. Seluruh antarmuka berbahasa Indonesia.

## 5. Cakupan

### 5.1 P0 — wajib untuk demo
| # | Fitur | Ringkas |
|---|---|---|
| F1 | Landing page | Masalah, cara kerja (3–4 langkah), manfaat, tombol Masuk/Daftar |
| F2 | Auth guru | Daftar (nama, sekolah, email, sandi), masuk, keluar; rute aplikasi terlindungi |
| F3 | Kelola kelas & siswa | CRUD kelas (nama, jenjang 1–6, target KCPM) dan siswa (nama panggilan, nomor absen) |
| F4 | Bank teks | Daftar teks bawaan per jenjang, lihat isi, tambah/ubah/hapus teks sendiri; jumlah kata otomatis |
| F5 | Sesi membaca | Pilih kelas → siswa → teks; pemberitahuan privasi; hitung mundur 3‑2‑1; teks besar dengan sorotan langsung; timer 60 detik + tombol Selesai |
| F6 | Halaman hasil | KCPM, akurasi, teks berwarna per kata, daftar kata salah/terlewat; klik kata untuk ganti label; skor dihitung ulang; Simpan |
| F7 | Dasbor kelas | Rerata KCPM, grafik batang KCPM terakhir per siswa + garis target, daftar siswa di bawah target |
| F8 | Riwayat siswa | Grafik garis KCPM dan akurasi dari waktu ke waktu + tabel sesi |
| F9 | Ekspor rekap kelas | Unduh CSV: nama, nomor absen, tanggal & KCPM/akurasi sesi terakhir, rerata, status vs target (dibutuhkan untuk Gambar 5.6) |

### 5.2 P1 — bila P0 selesai, teruji, dan ter-deploy
- Impor siswa dari CSV.
- Mode gelap.

### 5.3 Fitur tambahan (22 Des 2026)
Dikerjakan berurutan: F10, F11, lalu F12. Tidak boleh menggeser tugas wajib yang tersisa (T5.6, T15.3, T16, T18.4–T18.6).

| # | Fitur | Ringkas | Status |
|---|---|---|---|
| F10 | Gamifikasi kemajuan pribadi | Bintang 1–3 per sesi, lencana, layar perayaan, kartu Bintang Kelas dan Paling Berkembang, papan proyektor | Dikerjakan |
| F11 | Laporan orang tua | Tautan rahasia yang bisa kedaluwarsa dan dicabut, halaman laporan ramah ponsel tanpa login | Dikerjakan |
| F12 | Pojok Baca | Katalog buku anak yang menaut ke situs sumber | Dikerjakan 22 Des setelah F10–F11 lolos uji produksi |

F10 dan F11 ter-deploy paling lambat **Jumat, 25 Desember 2026**. F12 selesai 22 Desember 2026, sebelum batas 26 Desember.

### 5.4 Di luar cakupan
Rekaman audio, model ASR sendiri, aplikasi seluler native, akun siswa, akun orang tua, ranking skor antarsiswa, menyimpan atau menyalin isi buku, akun kepala sekolah, mode luring/PWA, penilaian prosodi, pertanyaan pemahaman. Semua dicatat sebagai pengembangan lanjutan (Bab 6 proposal).

## 6. Alur pengguna utama

```
Masuk → Dasbor (pilih kelas) → Mulai Asesmen
  → pilih siswa + teks → [sekali] pemberitahuan privasi → izin mikrofon
  → hitung mundur 3-2-1 → membaca (≤60 dtk, sorotan kata langsung)
  → Selesai / waktu habis → Halaman hasil (koreksi label opsional) → Simpan
  → [F10] layar perayaan siswa → Lanjut / Lewati → hasil tersimpan
  → kembali ke pilih siswa berikutnya  |  lihat Dasbor kelas / Riwayat siswa

[F11] Riwayat siswa → Bagikan ke orang tua → salin tautan / WhatsApp
  → orang tua membuka /laporan/<token> tanpa login
```

Setelah Simpan, tombol utama adalah **"Siswa berikutnya"** (kelas & teks tetap terpilih) agar guru bisa menguji satu kelas berturut-turut.

## 7. Persyaratan fungsional rinci

### 7.1 Modul penilaian — `lib/scoring.ts`
Fungsi murni, tanpa React/Supabase, dipakai klien dan server.

**Normalisasi**
- Huruf kecil, buang tanda baca (`.,!?;:"'()` dan sejenisnya, termasuk kutip lengkung dan elipsis).
- Pecah berdasarkan spasi.
- Kata ulang bertanda hubung → satu token tanpa tanda hubung ("kupu-kupu" → "kupukupu").
- Bilangan 0–100 berupa angka di transkrip → kata ("2" → "dua", "17" → "tujuh belas", "100" → "seratus"). Bila hasilnya lebih dari satu kata, dipecah menjadi beberapa token.

**Penjajaran (`align(acuan, transkrip)`)**
- Levenshtein tingkat kata (DP): substitusi = sisipan = hapus = 1; backtrace mengutamakan kecocokan.
- Dua token transkrip berurutan yang digabung sama dengan token acuan ("kupu" + "kupu" = "kupukupu") dihitung satu kata **benar**.
- Label per token acuan: `benar`, `salah`, `terlewat`, `belum_dibaca`.
- Posisi terakhir dicapai = indeks token acuan terakhir berlabel `benar`/`salah`. Token setelahnya = `belum_dibaca` (bukan kesalahan); hapus sebelum posisi itu = `terlewat`.
- Sisipan dicatat di `insertions`, tidak mengurangi skor.
- Keluaran per token: `{ urutan, kataAcuan, kataTerbaca | null, label }`.

**Skor (`rescore(labels, durasiDetik)`)**
```
durasiMenit = durasiDetik / 60
KCPM        = jumlahBenar / durasiMenit            (dibulatkan untuk tampilan)
Akurasi     = jumlahBenar / (benar + salah + terlewat) × 100%   (0 bila penyebut 0)
```
`belum_dibaca` tidak masuk penyebut akurasi.

**Uji (Vitest), minimal 10 kasus:** semua benar; satu substitusi; satu terlewat di tengah; berhenti di tengah teks; sisipan; "kupu-kupu" ditranskrip "kupu kupu"; angka "2" = "dua"; tanda baca & kapital; transkrip kosong; koreksi guru mengubah skor. Ditambah: durasi < 60 dtk (selesai lebih awal) dan teks referensi berisi kata ulang.

### 7.2 Pengenalan suara — `hooks/useSpeechRecognition.ts`
- `SpeechRecognition || webkitSpeechRecognition`, `continuous = true`, `interimResults = true`, `lang = "id-ID"`.
- Selama timer berjalan, mulai ulang otomatis di `onend` (Chrome berhenti saat hening).
- Transkrip berjalan = gabungan hasil final + interim terbaru. `align()` dijalankan dengan debounce ±150 ms setiap transkrip berubah.
- API tidak tersedia → pesan "Gunakan Google Chrome di laptop atau Android, atau Safari di iPhone" dan tombol Mulai dinonaktifkan.
- Izin mikrofon ditolak → pesan jelas dengan langkah mengaktifkan izin.
- Pemberitahuan privasi sebelum sesi pertama (disimpan di `localStorage` bila sudah disetujui): suara diproses oleh layanan pengenalan suara peramban; LancarBaca tidak menyimpan rekaman suara.

### 7.3 Sesi membaca (F5)
- Teks bacaan: huruf sans-serif ramah anak, 24–32 px, spasi baris lega; kata yang sedang/terakhir dicapai diberi penanda posisi.
- Status kata: **benar** hijau `#16A34A` + garis bawah tipis; **salah** merah + garis bawah bergelombang; **terlewat** abu-abu + coret/ikon kecil; **belum dibaca** netral. Animasi transisi warna ringan (Framer Motion).
- Timer 60 detik terlihat jelas; tombol Selesai untuk berhenti lebih awal (durasi = waktu sebenarnya).
- Sesi berakhir: hentikan pengenalan, kunci transkrip, arahkan ke halaman hasil tanpa memuat ulang (state disimpan di klien sampai disimpan ke server).
- Tombol Batal kembali ke pemilihan tanpa menyimpan.

### 7.4 Hasil & koreksi (F6)
- Tampil: KCPM besar, akurasi, durasi, jumlah benar/salah/terlewat, perbandingan dengan target kelas.
- Teks berwarna per kata; klik kata → pilih label `benar` / `salah` / `terlewat`. Skor diperbarui seketika di klien (fungsi `rescore` yang sama). Kata yang dikoreksi ditandai.
- Daftar kata salah (acuan → terbaca) dan terlewat.
- **Simpan** → `POST /api/sesi`.

### 7.5 API simpan sesi — `POST /api/sesi`
- Masukan: `siswaId`, `teksId`, `transkrip`, `durasiDetik`, `koreksi: { urutan, label }[]`.
- Server: verifikasi sesi Supabase; pastikan siswa milik guru (RLS); ambil `isi` teks dari DB (bukan dari klien); `durasiDetik` dibatasi 1–60; jalankan `align` → terapkan koreksi (set `dikoreksi_guru = true`) → `rescore`; simpan `sesi_asesmen` + `detail_kata` dalam satu transaksi (fungsi RPC Postgres).
- **Skor dari klien tidak pernah dipercaya.** Validasi masukan dengan Zod.
- Keluaran: `sesiId` dan ringkasan skor.

### 7.6 Dasbor kelas (F7)
- Kartu ringkasan: jumlah siswa, sudah dinilai, rerata KCPM (dari sesi terakhir tiap siswa), jumlah di bawah target.
- Grafik batang KCPM per siswa dengan garis referensi target (Recharts via shadcn chart).
- Daftar siswa di bawah target (tautan ke riwayat).
- Label **"Data contoh"** pada kelas demo.
- Keterangan target: "Acuan awal dari Kusumaningtyas dkk. (2025), bukan norma nasional."

### 7.7 Riwayat siswa (F8)
- Grafik garis KCPM dan akurasi per tanggal sesi (garis target opsional).
- Tabel sesi: tanggal, teks, KCPM, akurasi; klik untuk melihat detail hasil (baca-saja).

### 7.8 Bank teks (F4)
- Filter per jenjang; teks bawaan (`dibuat_oleh = null`) baca-saja; teks sendiri dapat diubah/dihapus.
- `jumlah_kata` dihitung dari normalisasi yang sama dengan `scoring.ts`.
- Validasi: judul wajib, isi 20–300 kata, peringatan bila mengandung angka.

### 7.9 Gamifikasi kemajuan pribadi (F10)
Bintang dan lencana **dihitung di server dari `sesi_asesmen` yang tersimpan**, tidak disimpan dan tidak diterima dari klien. Logikanya fungsi murni di `lib/gamifikasi.ts`. Sesi diurutkan menurut `tanggal`, lalu `id` bila waktunya sama.

**Bintang per sesi, `hitungBintang(sesiSekarang, sesiSebelumnya | null)`, 1–3**

| Bintang | Syarat |
|---|---|
| ★ | Menyelesaikan sesi; selalu didapat |
| +★ | KCPM lebih tinggi dari sesi sebelumnya milik siswa yang sama. Pada sesi pertama syaratnya akurasi ≥ 90% |
| +★ | Akurasi ≥ 95% |

**Lencana, `hitungLencana(riwayat, targetKelas)`**, mengembalikan lencana, sesi tempat pertama kali diperoleh, dan tanda `baru` bila diperoleh pada sesi terakhir.

| Lencana | Syarat |
|---|---|
| Langkah Pertama | Sesi pertama tersimpan |
| Rekor Baru | KCPM sesi ini tertinggi dari semua sesi siswa (lihat U2) |
| Akurasi Emas | Akurasi ≥ 95% |
| Naik Terus | KCPM naik pada 3 sesi berturut-turut (lihat U3) |
| Rajin Membaca | Sudah 5 sesi |
| Capai Target | KCPM ≥ target kelas; hanya bila kelas punya target |

**Layar perayaan** tampil setelah **Simpan**, memakai skor tersimpan sehingga koreksi guru sudah terhitung.
- Layar penuh, tombol besar: nama panggilan, bintang muncul satu per satu, konfeti ringan, lencana baru.
- Pesan hanya membandingkan siswa dengan dirinya sendiri, misalnya "Hebat, Bima! Kamu membaca 5 kata lebih banyak dari sebelumnya." Bila KCPM tidak naik, **jangan menyebut penurunan**; tampilkan pesan penyemangat.
- Tombol "Lanjut" ke hasil tersimpan (Siswa berikutnya, Lihat riwayat). Guru dapat menekan "Lewati" atau mematikan layar ini di pengaturan kelas.
- `prefers-reduced-motion` mematikan konfeti dan animasi besar. Kontras tetap AA. Ilustrasi buatan sendiri, tidak meniru produk lain.

**Di halaman yang sudah ada**
- Riwayat siswa: kolom bintang dan deretan lencana. Detail sesi: bintang sesi itu.
- Dasbor, kartu **Bintang Kelas**: total bintang bulan ini (kalender Asia/Jakarta) terhadap target bersama yang dapat diatur guru, default 3 × jumlah siswa. Tidak menampilkan siapa yang menyumbang paling sedikit.
- Dasbor, kartu **Paling Berkembang**: hingga 5 siswa dengan kenaikan KCPM terbesar dalam 30 hari terakhir (sesi terakhir dikurangi sesi pertama pada periode itu), hanya kenaikan positif dan minimal 2 sesi, tanpa nomor urut, dengan angka "+n kata".
- **Papan kelas** `kelas/[id]/papan`: kedua kartu dalam ukuran besar untuk proyektor, hanya untuk guru pemilik kelas.

**Uji (Vitest), minimal 10 kasus:** sesi pertama; KCPM naik, turun, sama; akurasi tepat 90% dan 95%; Naik Terus tepat 3 kali dan putus di tengah; kelas tanpa target; siswa satu sesi tidak masuk Paling Berkembang.

### 7.10 Laporan untuk orang tua (F11)
**Membuat tautan** di riwayat siswa lewat tombol "Bagikan ke orang tua":
- Server membuat token acak 32 byte (base64url) dan hanya menyimpan hash SHA-256-nya. Tautan lengkap **ditampilkan satu kali**; bila hilang, guru membuat yang baru.
- Masa berlaku 7, 30 (default), atau 90 hari. Satu tautan aktif per siswa: membuat yang baru mencabut yang lama.
- Salin tautan, atau kirim lewat `https://wa.me/?text=` tanpa mengisi nomor.
- Menampilkan masa aktif, kapan terakhir dibuka, dan tombol **Cabut**.
- Peringatan wajib: "Siapa pun yang memegang tautan ini dapat melihat laporan. Kirim hanya ke orang tua atau wali siswa."

**Halaman `/laporan/[token]`**, tanpa login dan baca-saja:
- Isi: nama panggilan, nama kelas, nama sekolah; KCPM dan akurasi sesi terakhir dengan penjelasan "KCPM = jumlah kata yang dibaca benar dalam satu menit"; grafik KCPM maksimal 10 sesi terakhir dengan garis target bila ada; bintang dan lencana; maksimal 10 kata yang perlu dilatih dari sesi terakhir; 2–3 saran latihan dari `lib/laporan-ortu.ts`.
- Saran menurut kondisi: akurasi < 90%, KCPM di bawah target, sudah mencapai target.
- **Tidak ditampilkan:** siswa lain, nomor absen, email guru, teks lengkap, transkrip.
- Token tidak valid, kedaluwarsa, atau dicabut memberi pesan yang sama: "Tautan ini sudah tidak berlaku. Mintalah tautan baru kepada guru."
- Pengaman: bentuk token diperiksa sebelum query; data diambil dengan service role dan hanya kolom yang dibutuhkan; `noindex, nofollow`; `Cache-Control: no-store`; `Referrer-Policy: no-referrer`.

**Uji, minimal 8 kasus:** token unik dan hash konsisten; tautan aktif, kedaluwarsa, dicabut; tautan baru mencabut yang lama; saran untuk tiga kondisi; laporan tidak memuat kolom terlarang. Ditambah uji RLS: guru A tidak dapat membaca tautan guru B.

### 7.11 Pojok Baca (F12, opsional)
Menu katalog buku anak, **bukan bagian asesmen**. Aplikasi hanya menyimpan data buku; buku dibaca di situs sumber. Isi buku tidak diunggah, diunduh, atau disalin.
- **Sumber:** Google Books API (route server, `GOOGLE_BOOKS_API_KEY` hanya di server, `filter=full` atau `partial`), Open Library API (hasil disimpan, tidak dipanggil setiap halaman dibuka; kontak pada `User-Agent` diambil dari env), Let's Read (diisi manual oleh admin, sampul hanya bila lisensinya mengizinkan).
- **`/pojok-baca`:** terbuka tanpa login dan ditampilkan di halaman depan; kartu buku, filter jenjang, pencarian judul, tombol "Baca di <sumber>" di tab baru dengan `rel="noopener noreferrer"`.
- **`/pojok-baca/kelola`:** khusus admin; cari lalu tambah, form manual, ubah, hapus.
- **Admin:** kolom `guru.is_admin`, hanya dapat diubah lewat SQL atau service role.
- **Data awal:** 8–12 buku yang tautannya benar-benar dibuka. Jangan mengarang judul atau tautan. Terisi 12 buku (11 Let's Read, 1 Open Library); Google Books menyusul bila kunci API tersedia.
- **Pengaman tautan:** tautan dan sampul hanya diterima dari host situs sumber yang dikenal.
- **Uji, minimal 5 kasus:** pemetaan respons kedua API, validasi form manual, RLS guru biasa dan admin.

## 8. Data (Supabase)

| Tabel | Kolom |
|---|---|
| `guru` | `id` (uuid = `auth.users.id`), `nama`, `sekolah`, `created_at` |
| `kelas` | `id`, `guru_id`, `nama_kelas`, `jenjang` (1–6), `target_kcpm` (int, null), `is_demo` (bool), `created_at` |
| `siswa` | `id`, `kelas_id`, `nama_panggilan`, `nomor_absen`, `created_at` |
| `teks_bacaan` | `id`, `judul`, `jenjang`, `isi`, `jumlah_kata`, `dibuat_oleh` (null = bawaan), `created_at` |
| `sesi_asesmen` | `id`, `siswa_id`, `teks_id`, `tanggal`, `durasi_detik`, `kcpm`, `akurasi`, `jumlah_benar`, `jumlah_salah`, `jumlah_terlewat`, `transkrip` |
| `detail_kata` | `id`, `sesi_id`, `urutan`, `kata_acuan`, `kata_terbaca`, `label`, `dikoreksi_guru` (bool) |

Tambahan dari handoff: `kelas.is_demo` untuk label "Data contoh". Baris `guru` dibuat otomatis lewat trigger saat `auth.users` dibuat.

**RLS (wajib):**
- `guru`: hanya baris sendiri.
- `kelas`: `guru_id = auth.uid()`.
- `siswa`, `sesi_asesmen`, `detail_kata`: hanya bila rantai induknya berakhir pada `kelas.guru_id = auth.uid()`.
- `teks_bacaan`: SELECT bila `dibuat_oleh is null or dibuat_oleh = auth.uid()`; INSERT/UPDATE/DELETE hanya bila `dibuat_oleh = auth.uid()`.
- Hapus kaskade: kelas → siswa → sesi → detail_kata.

**Tambahan v1.1 (migrasi baru):**

| Perubahan | Kolom | Fitur |
|---|---|---|
| `kelas` | `target_bintang` (int, null = 3 × jumlah siswa), `layar_perayaan` (bool, default true) | F10, lihat U1 |
| `tautan_ortu` | `id`, `siswa_id` (kaskade), `token_hash` (unik), `dibuat_oleh`, `kedaluwarsa_pada` (default 30 hari), `dicabut_pada`, `terakhir_dibuka`, `created_at` | F11 |
| `guru` | `is_admin` (bool, default false) | F12 |
| `koleksi_buku` | `id`, `judul`, `penulis`, `jenjang_min`, `jenjang_maks`, `bahasa`, `sumber` (enum), `id_sumber`, `tautan_baca`, `sampul_url`, `lisensi`, `deskripsi_singkat`, `ditambahkan_oleh`, `created_at` | F12 |

**RLS tambahan:**
- `tautan_ortu`: SELECT, INSERT, UPDATE hanya bila rantai siswa → kelas berakhir pada `guru_id = auth.uid()`; UPDATE dibatasi pada kolom `dicabut_pada`. Tanpa akses `anon`. Indeks pada `siswa_id`; indeks unik parsial menjamin satu tautan yang belum dicabut per siswa.
- `koleksi_buku`: SELECT untuk umum (kolom katalog saja) dan guru yang masuk; INSERT, UPDATE, DELETE hanya admin.
- **Penting untuk F12:** kebijakan `guru: ubah profil sendiri` yang ada sekarang mengizinkan guru mengubah semua kolom barisnya. Sebelum `is_admin` ditambahkan, izin UPDATE harus dibatasi pada `nama` dan `sekolah`, supaya guru tidak dapat menjadikan dirinya admin.

**Target KCPM bawaan:** kelas 2 = 66, kelas 3 = 81, kelas 4 = 122 (Kusumaningtyas dkk., 2025). Jenjang lain kosong. Diisi otomatis saat guru membuat kelas jenjang 2/3/4, tetap dapat diubah.

## 9. Konten bawaan dan data demo
- 8 teks bacaan **asli**: 2 untuk jenjang 1–2, 2 untuk 3–4, 2 untuk 5–6, 2 teks latihan pendek. 60–180 kata sesuai jenjang, tanpa angka, ada kata panjang, diftong (ai, au, oi), gugus konsonan (pr, tr, kl, str).
- Seed (`scripts/seed.ts`, memakai service role key): akun guru demo; satu kelas 3 berisi 12 siswa (nama panggilan fiktif); 4–6 sesi per siswa dalam 6 minggu terakhir dengan tren yang wajar (sebagian naik, beberapa di bawah target).
- Kredensial demo hanya di variabel lingkungan dan README, tidak di kode.
- F10: riwayat siswa demo menghasilkan bintang dan lencana beragam, termasuk Naik Terus dan Capai Target pada beberapa siswa. Kartu Bintang Kelas menghitung bulan berjalan dan Paling Berkembang 30 hari terakhir, jadi **seed dijalankan ulang menjelang penjurian dan sebelum final 10 Januari 2027** agar tidak kosong.

## 10. Persyaratan non-fungsional
- **Peramban:** sesi membaca sudah dicoba dengan suara asli di Chrome desktop, Chrome Android (Oppo F9), dan Safari iPhone (iPhone 13). Edge belum diuji. Firefox belum didukung: aplikasi dapat dibuka, tetapi sesi membaca menampilkan pesan dukungan.
- **Responsif:** nyaman di ponsel Android 360 px ke atas; layar sesi membaca diutamakan untuk mode potret.
- **Aksesibilitas:** kontras WCAG AA; status kata punya penanda selain warna; navigasi keyboard pada koreksi kata; label ARIA pada kontrol.
- **Kinerja:** pembaruan sorotan terasa langsung (debounce 150 ms, `align` < 10 ms untuk teks ≤ 200 kata).
- **Privasi laporan orang tua:** satu tautan hanya membuka laporan satu siswa; token tidak disimpan dalam bentuk asli; pratinjau tautan (judul dan metadata) tidak memuat nama siswa. Teks privasi di landing page, README, dan dialog privasi ikut diperbarui, karena data tidak lagi "terlihat oleh gurunya saja" setelah guru membagikan tautan.
- **Keamanan & privasi:** tanpa rekaman audio; hanya nama panggilan + nomor absen; RLS di semua tabel; skor dihitung ulang di server; kunci rahasia tidak pernah dikirim ke klien.
- **Kualitas kode:** TypeScript `strict`, ESLint + Prettier, Vitest lulus, struktur folder sesuai §11.

## 11. Tech stack dan struktur

| Lapisan | Pilihan |
|---|---|
| Frontend + backend | Next.js 15 (App Router), TypeScript; Route Handlers / Server Actions |
| UI | Tailwind CSS 4, shadcn/ui, Framer Motion (animasi ringan), lucide-react |
| Grafik | Recharts via komponen chart shadcn/ui |
| DB, auth, RLS | Supabase (PostgreSQL, Auth email+sandi, RLS) dengan `@supabase/ssr` |
| Pengenalan suara | Web Speech API (`id-ID`) |
| Validasi | Zod |
| Uji | Vitest |
| Deploy | Vercel ← GitHub |

Tidak dipakai: Express, Laravel, FastAPI, Prisma, Auth.js, MongoDB, Firebase.

```
app/(public)/page.tsx                 landing
app/(auth)/masuk, daftar
app/(app)/dasbor, kelas/[id], siswa/[id], teks, sesi/baru, sesi/[id]/hasil
app/(app)/sesi/[id]/perayaan          F10 layar perayaan
app/(app)/kelas/[id]/papan            F10 papan proyektor
app/laporan/[token]                   F11 laporan orang tua (publik)
app/(katalog)/pojok-baca, app/(app)/pojok-baca/kelola   F12
app/api/sesi/route.ts                 terima transkrip + durasi + koreksi, hitung ulang, simpan
lib/gamifikasi.ts, lib/laporan-ortu.ts    F10, F11 (+ uji)
lib/scoring.ts (+ scoring.test.ts)    normalisasi, align, rescore
lib/supabase/                         client & server helpers
hooks/useSpeechRecognition.ts
components/ui/                        shadcn
supabase/migrations/, scripts/seed.ts
docs/                                 PRD, tasklist, proposal
README.md
```

## 12. Desain
- **Palet:** merah `#D10005` (aksen/CTA), hitam `#1D181F` (teks/heading), putih, abu-abu netral. Status kata: hijau `#15803D`, merah, abu-abu `#6F6A75` (kontras AA pada latar putih).
- **Huruf:** Montserrat untuk judul & UI; teks bacaan memakai **Lexend** 24–32 px.
- **Layar perayaan (F10):** boleh lebih cerah dan membulat, Lexend besar; ilustrasi SVG buatan sendiri.
- **Nada:** bersih, hangat, profesional untuk guru; layar baca minim gangguan untuk anak.

## 13. README (dinilai)
Deskripsi + tangkapan layar, tautan demo, akun demo, fitur, tech stack, cara menjalankan lokal (clone, `.env.local`, migrasi, seed, `npm run dev`), cara menjalankan uji, penjelasan algoritma penilaian, batasan (dukungan peramban, akurasi ASR pada suara anak), nama tim.

## 14. Risiko dan mitigasi
| Risiko | Mitigasi |
|---|---|
| ASR salah dengar suara anak | Koreksi guru + hitung ulang di server; disebut sebagai batasan |
| Chrome memutus pengenalan saat hening | Restart otomatis di `onend` selama timer berjalan |
| Izin mikrofon / HTTPS di produksi | Deploy ke Vercel sejak hari ke-3, uji di Android nyata |
| Web Speech API tidak tersedia | Deteksi fitur + pesan dukungan |
| Waktu sangat sempit (7 hari) | P0 dulu, P1 hanya bila P0 ter-deploy; demo mulus > fitur banyak |
| Tautan laporan diteruskan ke orang lain | Token acak 32 byte, masa berlaku, tombol Cabut, peringatan saat membagikan, data seperlunya |
| Pratinjau tautan di WhatsApp tercatat sebagai "dibuka" | Permintaan dari bot pratinjau tidak memperbarui `terakhir_dibuka` (U6) |
| KCPM antarsesi dipengaruhi tingkat kesulitan teks | Bintang dan lencana hanya penyemangat; keputusan guru tetap berdasar skor dan riwayat |
| Fitur baru menggeser tugas wajib | Batas 25 Des untuk F10–F11; F12 opsional; tugas wajib tidak dipindah |
| Hasil interim berubah-ubah → sorotan berkedip | Debounce + animasi transisi halus; label final hanya dari transkrip final + interim terakhir saat berhenti |

## 15. Jadwal
P0 (F1–F9) selesai dan live pada 22 Desember 2026, lebih cepat dari rencana v1.0. Jadwal sisa:

| Tanggal | Fokus |
|---|---|
| Sel 22 Des | F10: modul gamifikasi + uji, layar perayaan |
| Rab 23 Des | F10: riwayat, dasbor, papan, seed; deploy dan cek di ponsel |
| Kam 24 Des | F11 lengkap; deploy |
| Jum 25 Des | **Batas F10–F11.** Uji produksi, T5.6, T15.3, Gambar 5.7–5.8; F12 hanya bila semua beres |
| Sab–Min 26–27 Des | README dan kualitas kode, video demo, proposal final |
| Sen 28 Des | **Batas pengumpulan** |
| Min 10 Jan 2027 | Final online; jalankan ulang seed demo sebelumnya |

## 16. Keputusan

### 16.1 Disetujui
- **D1.** Ekspor rekap kelas ke CSV naik ke P0 (F9). Impor CSV tetap P1.
- **D2.** Next.js 15 sesuai handoff.
- **D3.** Kolom `kelas.is_demo` untuk label "Data contoh".
- **D4.** Nama repo `lancarbaca`, repo GitHub publik. Akun Supabase & Vercel dikonfirmasi saat setup.
- **D5.** Huruf teks bacaan: Lexend.
- **D6** (22 Des)**.** Tanpa ranking skor antarsiswa. Semua yang dilihat siswa membandingkan siswa dengan dirinya sendiri. Dasbor guru (grafik per siswa, daftar "Perlu perhatian") tetap ada sebagai alat kerja guru dan tidak tampil di papan proyektor.
- **D7** (22 Des)**.** Laporan orang tua lewat tautan, bukan akun.

### 16.2 Rincian F10–F11 yang disetujui (22 Des 2026)
Melengkapi bagian yang belum diatur, atau saling bertentangan, di handoff tambahan.

- **U1.** F10 tetap butuh satu migrasi kecil. Bintang dan lencana memang tidak disimpan, tetapi target bersama dan pilihan melewati layar perayaan adalah pengaturan kelas (`kelas.target_bintang`, `kelas.layar_perayaan`).
- **U2.** Rekor Baru berlaku mulai sesi kedua dan harus melampaui, bukan menyamai, KCPM tertinggi sebelumnya. Tanpa ini setiap siswa otomatis mendapatkannya di sesi pertama.
- **U3.** Naik Terus berarti tiga kenaikan berturut-turut, jadi paling cepat diperoleh pada sesi keempat.
- **U4.** Daftar Paling Berkembang diurutkan menurut nama, bukan besar kenaikan, agar tidak terbaca sebagai peringkat.
- **U5.** Layar perayaan menjadi halaman sendiri, `/sesi/[id]/perayaan`, supaya datanya dibaca dari server dan aman bila halaman dimuat ulang.
- **U6.** Bot pratinjau tautan (misalnya WhatsApp) tidak dihitung sebagai "terakhir dibuka".
- **U7.** Alamat dasar tautan laporan diambil dari konfigurasi, tidak ditulis tetap di kode, agar dapat diuji di lokal.
- **U8.** Membuat tautan baru dan mencabut yang lama dilakukan dalam satu transaksi, supaya tidak pernah ada dua tautan aktif.
- **U9.** Laporan untuk siswa yang belum punya sesi tidak dapat dibagikan; tombolnya nonaktif dengan keterangan.
- **U10.** Batas F10–F11 adalah Jumat, 25 Desember. Handoff menulis "Kamis, 25 Desember" dan "Minggu, 28 Desember"; menurut kalender, 25 Desember 2026 hari Jumat dan 28 Desember hari Senin.
