# Tasklist — LancarBaca

Turunan dari [PRD.md](PRD.md) v1.1. Centang `[x]` saat selesai. Kode tugas (mis. `T1.3`) dipakai di pesan commit.
Batas pengumpulan: **Senin, 28 Desember 2026**.

Aturan: kerjakan P0 berurutan. P1 hanya disentuh setelah seluruh P0 ter-deploy dan lolos uji asap di produksi.
Fitur tambahan berurutan T19 → T20 → T21, dan tidak boleh menggeser tugas wajib yang tersisa: T16, T18.4–T18.6.
Pengelompokan "Hari 1–7" di bawah adalah rencana awal; P0 selesai lebih cepat. Jadwal sisa ada di PRD §15.

---

## Hari 1 — Sen 21 Des · Fondasi & modul penilaian

### T1 Setup proyek

- [x] T1.1 Scaffold Next.js 15 (App Router, TypeScript strict, ESLint, `src/` tidak dipakai, alias `@/*`)
- [x] T1.2 Tailwind CSS 4 + shadcn/ui init (button, card, input, label, dialog, select, table, badge, dropdown-menu, sonner, chart)
- [x] T1.3 Font: Montserrat (UI) + Lexend (teks bacaan) via `next/font`; token warna `#D10005`, `#1D181F`, status kata
- [x] T1.4 Prettier, skrip `lint`, `typecheck`, `test`; Vitest terpasang
- [x] T1.5 `.env.example` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DEMO_EMAIL`, `DEMO_PASSWORD`)
- [x] T1.6 Git init, repo GitHub publik `lancarbaca`, commit awal

### T2 Supabase

- [x] T2.1 Buat proyek Supabase, isi `.env.local` (proyek `lancarbaca-sg` di org Faiz, region Singapura; proyek lama di Irlandia dijeda)
- [x] T2.2 Migrasi `0001_schema.sql`: 6 tabel + `kelas.is_demo`, constraint (jenjang 1–6, label enum), indeks FK, kaskade hapus
- [x] T2.3 Trigger `auth.users` → baris `guru` (nama, sekolah dari metadata pendaftaran)
- [x] T2.4 Migrasi `0002_rls.sql`: RLS semua tabel sesuai PRD §8
- [x] T2.5 Fungsi RPC `simpan_sesi(...)` (security definer, hanya service role) untuk insert sesi + detail kata dalam satu transaksi
- [x] T2.6 `lib/supabase/` helper client, server, middleware (`@supabase/ssr`); generate tipe DB (tipe DB menyusul setelah proyek Supabase ada)
- [x] T2.7 Uji RLS: 15 skenario lulus di PGlite dan di Supabase; Security Advisor bersih

### T3 Modul penilaian `lib/scoring.ts`

- [x] T3.1 `normalize()` — huruf kecil, tanda baca, kata ulang, angka 0–100 → kata
- [x] T3.2 `align()` — Levenshtein tingkat kata, backtrace utamakan cocok, gabung dua token ("kupu"+"kupu"), label `belum_dibaca`, `insertions`
- [x] T3.3 `rescore(labels, durasiDetik)` — KCPM, akurasi, jumlah per label
- [x] T3.4 `applyCorrections(alignment, koreksi)`
- [x] T3.5 `scoring.test.ts` ≥ 12 kasus (10 dari PRD §7.1 + durasi < 60 dtk + teks acuan berisi kata ulang) — semua lulus

## Hari 2 — Sel 22 Des · Inti demo: sesi membaca

### T4 Pengenalan suara

- [x] T4.1 `hooks/useSpeechRecognition.ts`: start/stop, final + interim, restart otomatis di `onend` selama aktif
- [x] T4.2 Deteksi dukungan peramban → pesan "Gunakan Google Chrome atau Microsoft Edge"
- [x] T4.3 Tangani izin mikrofon ditolak dengan pesan + langkah
- [x] T4.4 Dialog pemberitahuan privasi (sekali, simpan di `localStorage`)

### T5 Halaman sesi `sesi/baru`

- [x] T5.1 Langkah pilih kelas → siswa → teks (query param untuk "siswa berikutnya") — belum diuji dengan data Supabase
- [x] T5.2 Hitung mundur 3‑2‑1
- [x] T5.3 Komponen `ReadingText`: kata besar (Lexend 24–32 px), warna + penanda non-warna, animasi Framer Motion, penanda posisi
- [x] T5.4 Timer 60 dtk, tombol Selesai & Batal; `align()` dengan debounce 150 ms
- [x] T5.5 Simpan state hasil di klien (context/sessionStorage) lalu ke halaman hasil
- [x] T5.6 Uji suara langsung di Chrome desktop & Android — suara asli lancar di Chrome desktop, Edge desktop, Chrome Android (Oppo F9), dan Safari iPhone (iPhone 13), 22 Des
- [x] T5.7 Halaman /coba: sesi membaca tanpa login dengan teks latihan (hasil tidak disimpan)

## Hari 3 — Rab 23 Des · Hasil, API, auth, deploy

### T6 Auth

- [x] T6.1 Halaman `masuk` dan `daftar` (nama, sekolah, email, sandi), validasi Zod, pesan galat Bahasa Indonesia
- [x] T6.2 Middleware proteksi rute `(app)`, tombol Keluar
- [x] T6.3 Layout aplikasi: header/nav (Dasbor, Kelas, Bank Teks, Mulai Asesmen), responsif ponsel

### T7 Hasil & simpan

- [x] T7.1 Halaman hasil: KCPM, akurasi, durasi, ringkasan, perbandingan target
- [x] T7.2 Koreksi label dengan klik kata (popover benar/salah/terlewat, akses keyboard), skor live
- [x] T7.3 Daftar kata salah (acuan → terbaca) dan terlewat
- [x] T7.4 `POST /api/sesi`: Zod, ambil teks dari DB, clamp durasi, align → koreksi → rescore → RPC
- [x] T7.5 Tombol "Siswa berikutnya" dan "Lihat riwayat" (halaman riwayat menyusul di T12)
- [x] T7.6 Halaman detail sesi tersimpan (baca-saja) `sesi/[id]/hasil`

### T8 Deploy awal

- [x] T8.1 Hubungkan repo ke Vercel, set env, deploy
- [x] T8.2 Uji asap produksi: daftar → sesi → simpan, izin mikrofon di HTTPS, Chrome Android

## Hari 4 — Kam 24 Des · Data master

### T9 Kelas & siswa

- [x] T9.1 Daftar kelas + tambah/ubah/hapus (target KCPM terisi otomatis untuk jenjang 2/3/4, keterangan "acuan awal")
- [x] T9.2 Halaman kelas: daftar siswa + tambah/ubah/hapus, konfirmasi hapus
- [x] T9.3 Empty state yang mengarahkan langkah berikutnya

### T10 Bank teks

- [x] T10.1 Daftar teks, filter jenjang, lihat isi
- [x] T10.2 Tambah/ubah/hapus teks sendiri; jumlah kata otomatis; validasi 20–300 kata, peringatan angka
- [x] T10.3 Tulis 8 teks bawaan asli (2× jenjang 1–2, 2× 3–4, 2× 5–6, 2 latihan) sesuai PRD §9
- [x] T10.4 Migrasi/seed teks bawaan (`npm run seed:teks` membuat ulang migrasi dari `lib/teks-bawaan.ts`)

## Hari 5 — Jum 25 Des · Dasbor, riwayat, ekspor, data demo

### T11 Dasbor kelas

- [x] T11.1 Kartu ringkasan (jumlah siswa, sudah dinilai, rerata KCPM, di bawah target)
- [x] T11.2 Grafik batang KCPM per siswa + garis target
- [x] T11.3 Daftar siswa di bawah target; label "Data contoh" bila `is_demo`

### T12 Riwayat siswa

- [x] T12.1 Grafik garis KCPM & akurasi per tanggal
- [x] T12.2 Tabel sesi dengan tautan ke detail

### T13 Ekspor CSV (F9)

- [x] T13.1 Route `GET /api/kelas/[id]/ekspor` → CSV (UTF‑8 BOM, pemisah titik koma & desimal koma sesuai Excel Indonesia)
- [x] T13.2 Tombol Ekspor di dasbor kelas

### T14 Seed demo

- [x] T14.1 `scripts/seed-demo.ts` (`npm run seed:demo`) (service role): akun guru demo, kelas 3 `is_demo` berisi 12 siswa fiktif, 4–6 sesi/siswa dalam 6 minggu dengan tren wajar
- [x] T14.2 Jalankan seed di produksi, verifikasi dasbor & grafik

## Hari 6 — Sab 26 Des · Poles & dokumentasi

### T15 Landing & UI

- [x] T15.1 Landing: hero, masalah (data PISA/Bank Dunia), cara kerja, manfaat, CTA Masuk/Daftar
- [x] T15.2 Audit UI/UX: konsistensi, kontras AA, fokus keyboard, loading & error state
- [x] T15.3 Uji menyeluruh di ponsel Android (Chrome) dan Edge desktop
- [ ] T15.5 Uji dengan anak SD kelas 1 dan 5 (22 Des) — temuan: layanan suara HP menolak di sesi kedua; aplikasi mencoba lagi sendiri sampai sekitar 14 detik, dan teks baru muncul setelah mikrofon siap supaya kata pertama tidak hilang. Nama "Momo" terdengar "Mama", diganti "Manis" dan sudah dikenali (23 Des). Tinggal memastikan sesi kedua dan ketiga lancar di HP yang sama

### T16 README & kualitas kode

- [ ] T16.1 README lengkap sesuai PRD §13 (+ tangkapan layar) — tinggal kata sandi akun demo
- [x] T16.2 `lint`, `typecheck`, `test` bersih; hapus kode mati
- [ ] T16.3 (Opsional) GitHub Actions: lint + typecheck + test

### T17 P1 (hanya bila P0 beres)

- [ ] T17.1 Impor siswa dari CSV
- [ ] T17.2 Mode gelap

## Fitur tambahan — F10 dan F11 ter-deploy paling lambat Jum 25 Des

> Rencana dan rincian U1–U10 (PRD §16.2) disetujui 22 Des.

### T19 Gamifikasi (F10, PRD §7.9)

- [x] T19.1 `lib/gamifikasi.ts` + uji
  - [x] `hitungBintang`, `hitungLencana`, total bintang bulan berjalan (Asia/Jakarta), `palingBerkembang`, pesan perayaan
  - [x] ≥ 10 kasus Vitest sesuai PRD, termasuk batas tepat 90% dan 95%
- [x] T19.2 Layar perayaan `/sesi/[id]/perayaan`
  - [x] Migrasi `kelas.target_bintang` dan `kelas.layar_perayaan`; isian di form kelas
  - [x] Bintang, konfeti, lencana baru, pesan tanpa menyebut penurunan, tombol Lanjut dan Lewati
  - [x] Alur Simpan diarahkan ke layar ini; `prefers-reduced-motion`; ilustrasi SVG sendiri
- [x] T19.3 Riwayat siswa (kolom bintang, deretan lencana) dan detail sesi (bintang)
- [x] T19.4 Dasbor dan papan
  - [x] Kartu Bintang Kelas + ubah target, kartu Paling Berkembang
  - [x] Papan proyektor `/kelas/[id]/papan`, hanya guru pemilik
- [x] T19.5 Perbarui `seed-demo.ts`: bintang dan lencana beragam, termasuk Naik Terus dan Capai Target
- [x] T19.6 README (fitur, aturan bintang, migrasi), deploy, cek di ponsel (tim, 22 Des)

### T20 Laporan orang tua (F11, PRD §7.10)

- [x] T20.1 Migrasi `tautan_ortu` + RLS + uji
  - [x] Izin `anon` dicabut, UPDATE hanya kolom `dicabut_pada`, satu tautan aktif per siswa
  - [x] Uji RLS: guru A tidak dapat membaca atau mencabut tautan guru B; Security Advisor bersih
- [x] T20.2 Buat dan cabut tautan di riwayat siswa: masa berlaku 7/30/90 hari, salin, WhatsApp, status, peringatan wajib
- [x] T20.3 Halaman publik `/laporan/[token]`
  - [x] `lib/laporan-ortu.ts`: token, hash, saran latihan, penyusun data tanpa kolom terlarang; ≥ 8 kasus Vitest
  - [x] Pesan seragam untuk tautan tidak berlaku; `noindex`, `no-store`, `no-referrer`; metadata tanpa nama siswa
  - [x] Bot pratinjau tidak memperbarui `terakhir_dibuka`
- [x] T20.4 Teks privasi: landing page ("terlihat oleh gurunya saja"), dialog privasi, README; tabel migrasi README
- [x] T20.5 Deploy dan uji produksi di ponsel: buka tanpa login, kirim lewat WhatsApp, cabut lalu buka lagi (tim, 22 Des)

### T21 Pojok Baca (F12, **opsional**, PRD §7.11)

Hanya bila T19 dan T20 lolos uji produksi. Bila belum mulai pada 26 Des, tulis sebagai rencana di Bab 6 proposal.

- [x] T21.1 Batasi UPDATE `guru` ke kolom `nama` dan `sekolah` **sebelum** menambah `is_admin`; migrasi `koleksi_buku` + RLS + uji
- [x] T21.2 Route pencarian Google Books dan Open Library (kunci API dari tim, hanya di server) — Google Books aktif setelah `GOOGLE_BOOKS_API_KEY` diisi
- [x] T21.3 Halaman katalog dan kelola, menu navigasi
- [x] T21.4 Seed 12 buku yang halamannya sudah dibuka satu per satu
- [x] T21.5 Angkat satu akun admin lewat SQL, lalu coba tambah, ubah, dan hapus buku

## Hari 7 — Min 27 Des · Materi pengumpulan

### T18 Bahan proposal & demo

- [x] T18.1 Tangkapan layar Gambar 5.1–5.6
- [x] T18.2 Isi Tabel 5.1 (Hasil Uji Fungsional) — 6 skenario
- [x] T18.3 Uji skor vs hitungan manual pada satu teks uji (dokumentasikan)
- [ ] T18.4 Rekam & unggah video demo YouTube
- [ ] T18.5 Isi Tautan Karya (website, video, repo, akun demo) di proposal — website dan repo sudah diisi, menunggu video dan akun demo
- [ ] T18.6 Perbaikan akhir, jalankan ulang `seed:demo`, cek ulang produksi, kumpulkan
- [x] T18.7 Bahan F10–F11: Gambar 5.7 (layar perayaan), Gambar 5.8 (laporan orang tua ukuran ponsel), tiga skenario baru Tabel 5.1, catatan cara uji
- [ ] T18.8 Sebelum final 10 Januari 2027: jalankan ulang `seed:demo` agar kartu bulanan dan 30 hari terisi

## Sen 28 Des — Batas pengumpulan

- [ ] Proposal PDF final, website live/video, repo publik + README terkumpul
