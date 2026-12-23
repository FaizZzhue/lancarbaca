# LancarBaca

**Asesmen kelancaran membaca nyaring untuk guru Sekolah Dasar, langsung di peramban.**

Siswa membaca teks selama 60 detik di depan laptop atau ponsel. LancarBaca mendengarkan lewat pengenalan suara bawaan peramban, menyorot setiap kata secara langsung (benar, salah, terlewat), lalu menghitung **KCPM** (kata benar per menit) dan **akurasi**. Guru memeriksa dan mengoreksi hasilnya, menyimpan, lalu memantau perkembangan kelas dari dasbor.

> Karya Tim **Dak Lemak Eror**, Universitas Multi Data Palembang, untuk IT Competition 2026 cabang Web Development.
> Achmad Faiz Yudha Ramadhan · Wasilah Maulia

**Aplikasi:** <https://lancarbaca.vercel.app>

- **Tanpa akun:** buka [mode coba](https://lancarbaca.vercel.app/coba) di Google Chrome (laptop atau Android) atau Safari (iPhone), izinkan mikrofon, lalu bacakan teksnya.
- **Akun demo:** `demo@lancarbaca.test`, berisi kelas 3A dengan 12 siswa fiktif dan riwayat 6 minggu.
- **Akun sendiri:** [daftar sebagai guru](https://lancarbaca.vercel.app/daftar), langsung aktif tanpa konfirmasi email.

![Dasbor kelas: rerata KCPM, grafik KCPM per siswa, dan daftar siswa yang perlu perhatian](docs/gambar/dasbor.jpg)

| Hasil sesi                                                                                                | Riwayat siswa                                                                      |
| --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| ![Hasil sesi: KCPM, akurasi, dan teks dengan kata benar, salah, dan terlewat](docs/gambar/hasil-sesi.jpg) | ![Riwayat siswa: grafik KCPM dan akurasi tiap sesi](docs/gambar/riwayat-siswa.jpg) |

Semua nama siswa pada gambar adalah data contoh.

## Fitur

|     | Fitur                       | Keterangan                                                                                         |
| --- | --------------------------- | -------------------------------------------------------------------------------------------------- |
| 🎙️  | **Sesi membaca 60 detik**   | Hitung mundur, penyorotan kata langsung, layar tetap menyala selama sesi                           |
| ✍️  | **Koreksi guru**            | Klik kata untuk mengganti labelnya; skor dihitung ulang seketika                                   |
| 💾  | **Skor dihitung di server** | Server menilai ulang transkrip sebelum menyimpan, jadi skor tidak bisa diubah dari peramban        |
| 🏫  | **Kelas & siswa**           | Tambah banyak siswa sekaligus (tempel daftar nama), target KCPM terisi otomatis untuk kelas 2–4    |
| 📚  | **Bank teks**               | 8 teks bawaan asli untuk kelas 1–6 dan teks buatan guru, dengan hitungan kata dan peringatan angka |
| 📊  | **Dasbor kelas**            | Rerata KCPM, grafik KCPM per siswa dengan garis target, daftar siswa yang perlu perhatian          |
| 📈  | **Riwayat siswa**           | Grafik KCPM dan akurasi dari waktu ke waktu, tabel semua sesi                                      |
| ⭐  | **Bintang & lencana**       | Layar perayaan setelah sesi; siswa dibandingkan dengan dirinya sendiri, tanpa peringkat            |
| 👪  | **Laporan orang tua**       | Tautan rahasia per siswa untuk dibuka di ponsel tanpa akun; punya masa berlaku dan bisa dicabut    |
| 📽️  | **Papan kelas**             | Target bintang bersama dan siswa yang paling berkembang, untuk proyektor                           |
| 📖  | **Pojok Baca**              | Katalog buku cerita gratis per jenjang; bukunya dibaca di situs sumber                             |
| 📄  | **Ekspor CSV**              | Rekap kelas siap dibuka di Excel                                                                   |
| 🧪  | **Mode coba**               | `/coba` untuk mencoba sesi membaca tanpa akun, hasilnya tidak disimpan                             |

## Cara penilaian

1. Teks acuan dipecah menjadi kata dan dinormalisasi: huruf kecil, tanpa tanda baca, angka ditulis dengan huruf.
2. Transkrip dari pengenalan suara dijajarkan dengan teks acuan menggunakan _edit distance_ (Levenshtein) tingkat kata.
   - Kata yang dipecah oleh pengenalan suara, misalnya "kupu kupu" untuk "kupu-kupu", tetap dianggap cocok.
   - Kemiripan huruf hanya dipakai untuk memilih pasangan kata yang paling masuk akal, bukan untuk membenarkan kata yang keliru dibaca.
3. Setiap kata acuan mendapat label **benar**, **salah**, **terlewat**, atau **belum dibaca** (kata sesudah posisi terakhir yang dicapai siswa, tidak dihitung sebagai kesalahan).
4. Skor:
   - **KCPM** = jumlah kata benar ÷ (durasi detik ÷ 60), dibulatkan.
   - **Akurasi** = kata benar ÷ (benar + salah + terlewat) × 100%.

Logika ini ada di [`lib/scoring.ts`](lib/scoring.ts) sebagai fungsi murni dan dipakai bersama oleh klien (sorotan langsung, koreksi) dan server (penilaian ulang sebelum disimpan).

**Target KCPM acuan:** kelas 2 = 66, kelas 3 = 81, kelas 4 = 122, dari Kusumaningtyas dkk. (2025). Angka ini acuan awal, bukan norma nasional, dan guru dapat mengubahnya per kelas.

## Bintang dan lencana

Setiap sesi tersimpan mendapat 1–3 bintang:

- ★ menyelesaikan sesi (selalu didapat)
- ★ KCPM lebih tinggi dari sesi sebelumnya; pada sesi pertama, akurasi minimal 90%
- ★ akurasi minimal 95%

Lencana: **Langkah Pertama**, **Rekor Baru** (melampaui KCPM tertinggi sebelumnya), **Akurasi Emas** (akurasi ≥ 95%), **Naik Terus** (KCPM naik tiga kali berturut-turut), **Rajin Membaca** (lima sesi), dan **Capai Target**.

Semuanya dihitung dari sesi yang tersimpan di server ([`lib/gamifikasi.ts`](lib/gamifikasi.ts)), jadi tidak bisa diubah dari peramban. Siswa tidak pernah diberi peringkat terhadap temannya, dan layar perayaan tidak menyebut penurunan. Guru dapat mematikan layar ini atau mengubah target bintang di pengaturan kelas.

## Pojok Baca

Menu tambahan di luar asesmen, terbuka untuk umum di [`/pojok-baca`](https://lancarbaca.vercel.app/pojok-baca) tanpa akun. Isinya 12 buku awal dari [Let's Read](https://www.letsreadasia.org) dan [Open Library](https://openlibrary.org) / Internet Archive. LancarBaca hanya menyimpan data buku (judul, penulis, jenjang, lisensi, tautan). Isi buku tidak diunggah atau disalin; guru dan siswa membacanya di situs sumber. Sampul ditampilkan utuh dari situs sumber beserta nama pembuat dan lisensinya; buku tanpa sampul memakai sampul bawaan.

Koleksi diubah oleh admin di `/pojok-baca/kelola`: mencari di Open Library atau Google Books, atau mengisi manual. Tautan hanya diterima dari situs sumber yang dikenal. Admin diangkat lewat SQL Editor Supabase, tidak dari aplikasi:

```sql
update public.guru set is_admin = true
where id = (select id from auth.users where email = 'email-admin@contoh.id');
```

## Privasi dan keamanan

- **Tanpa rekaman audio.** Yang disimpan hanya transkrip teks dan label tiap kata. Saat sesi berjalan, suara siswa diproses oleh layanan pengenalan suara peramban: milik Google di Chrome, Microsoft di Edge, dan Apple di Safari. Hal ini dijelaskan kepada guru sebelum sesi pertama.
- **Data siswa minimal:** hanya nama panggilan dan nomor absen. Siswa tidak membuat akun.
- **Row Level Security** aktif di semua tabel: guru hanya dapat melihat kelas, siswa, sesi, dan teks miliknya sendiri. Koleksi Pojok Baca dapat dibaca umum, tetapi hanya admin yang dapat mengubahnya.
- **Laporan orang tua hanya terbuka bila guru membagikannya.** Tautannya berisi token acak 32 byte; basis data hanya menyimpan hash SHA-256-nya. Satu tautan membuka laporan satu siswa, berlaku 7, 30, atau 90 hari, dan bisa dicabut kapan saja. Nomor absen, transkrip, teks lengkap, dan data siswa lain tidak ditampilkan, dan halamannya tidak diindeks mesin pencari.
- **Kunci rahasia Supabase hanya di server.** Kunci ini dipakai untuk menyimpan sesi lewat fungsi basis data yang hanya boleh dijalankan server dan untuk membaca laporan orang tua setelah tautannya terbukti sah, dan tidak pernah dikirim ke peramban.

## Peramban yang didukung

Sesi membaca membutuhkan Web Speech API dan koneksi internet:

| Peramban                 | Sesi membaca                                                                      |
| ------------------------ | --------------------------------------------------------------------------------- |
| Google Chrome (desktop)  | ✅ Sudah dicoba dengan suara asli                                                 |
| Google Chrome (Android)  | ✅ Sudah dicoba dengan suara asli di Oppo F9                                      |
| Safari (iPhone)          | ✅ Sudah dicoba dengan suara asli di iPhone 13                                    |
| Microsoft Edge (desktop) | ✅ Sudah dicoba dengan suara asli                                                 |
| Firefox                  | ❌ Belum didukung; aplikasi dapat dibuka, tetapi sesi membaca tidak dapat dimulai |

Mikrofon hanya dapat dipakai di `https://` atau `localhost`.

## Teknologi

| Lapisan                  | Pilihan                                                                                |
| ------------------------ | -------------------------------------------------------------------------------------- |
| Kerangka                 | Next.js 15 (App Router, Server Actions, Route Handlers), React 19, TypeScript _strict_ |
| Tampilan                 | Tailwind CSS 4, shadcn/ui, lucide-react, Recharts; huruf Lexend untuk teks bacaan      |
| Basis data & autentikasi | Supabase (PostgreSQL, Auth email + kata sandi, RLS) melalui `@supabase/ssr`            |
| Pengenalan suara         | Web Speech API (`id-ID`)                                                               |
| Validasi & uji           | Zod, Vitest                                                                            |
| Hosting                  | Vercel                                                                                 |

## Menjalankan secara lokal

Yang dibutuhkan: Node.js 20 atau lebih baru, dan satu proyek [Supabase](https://supabase.com) (paket gratis cukup).

```bash
git clone https://github.com/FaizZzhue/lancarbaca.git
cd lancarbaca
npm install
cp .env.example .env.local
```

### 1. Siapkan basis data

Jalankan berkas di [`supabase/migrations/`](supabase/migrations) **berurutan** di Supabase Dashboard → SQL Editor:

| Berkas                                     | Isi                                                                          |
| ------------------------------------------ | ---------------------------------------------------------------------------- |
| `20261221000001_skema.sql`                 | Tabel, relasi, dan trigger pembuatan profil guru                             |
| `20261221000002_rls.sql`                   | Kebijakan Row Level Security                                                 |
| `20261221000003_simpan_sesi.sql`           | Fungsi `simpan_sesi` untuk menyimpan sesi dan detail kata sekaligus          |
| `20261221000004_cabut_execute_trigger.sql` | Mencabut izin menjalankan fungsi trigger dari klien                          |
| `20261222000001_teks_bawaan.sql`           | 8 teks bacaan bawaan                                                         |
| `20261222000002_gamifikasi.sql`            | Target bintang dan pilihan layar perayaan per kelas                          |
| `20261222000003_tautan_ortu.sql`           | Tautan laporan orang tua: hash token, masa berlaku, RLS, dan izin per kolom  |
| `20261222000004_pojok_baca.sql`            | Koleksi buku, peran admin, dan pembatasan kolom profil yang bisa diubah guru |
| `20261222000005_buku_awal.sql`             | 12 buku awal Pojok Baca                                                      |
| `20261222000006_pojok_baca_umum.sql`       | Akses baca Pojok Baca untuk umum dan sampul buku awal                        |
| `20261223000001_nama_teks_manis.sql`       | Nama tokoh teks kelas 1 diganti agar mudah dikenali mesin suara              |

Jika memakai Supabase CLI, cukup jalankan `supabase link` lalu `supabase db push`.

Untuk pengembangan, matikan **Authentication → Sign In / Providers → Email → Confirm email** agar akun baru bisa langsung masuk tanpa membuka email konfirmasi.

### 2. Isi `.env.local`

Nilai-nilainya ada di Supabase Dashboard → **Project Settings → API Keys**.

| Variabel                        | Isi                                                                                               |
| ------------------------------- | ------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | URL proyek, `https://<ref>.supabase.co`                                                           |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | _Publishable key_ (`sb_publishable_…`)                                                            |
| `SUPABASE_SERVICE_ROLE_KEY`     | _Secret key_ (`sb_secret_…`). Hanya untuk server; jangan pernah di-commit atau dikirim lewat chat |
| `GOOGLE_BOOKS_API_KEY`          | Opsional. Mengaktifkan pencarian Google Books di `/pojok-baca/kelola`. Hanya untuk server         |
| `OPEN_LIBRARY_KONTAK`           | Opsional. Email kontak tim yang dikirim ke Open Library saat mencari buku                         |
| `DEMO_EMAIL`, `DEMO_PASSWORD`   | Akun demo yang dibuat skrip seed                                                                  |

Tanpa `SUPABASE_SERVICE_ROLE_KEY`, semua halaman tetap berjalan, tetapi menyimpan hasil sesi akan ditolak dengan pesan yang jelas.

### 3. Isi data demo (opsional)

```bash
npm run seed:demo
```

Skrip ini membuat akun guru demo dari `DEMO_EMAIL` dan `DEMO_PASSWORD`, beserta kelas 3A berlabel **Data contoh** yang berisi 12 siswa fiktif dan 4–6 sesi per siswa selama 6 minggu terakhir. Setiap sesi dinilai dengan mesin penilaian yang sama dengan aplikasi, sehingga skor dan sorotan katanya konsisten.

Skrip aman dijalankan ulang: data demo dikembalikan ke keadaan awal. Akibatnya, siapa pun yang sedang masuk dengan akun demo akan dikeluarkan.

### 4. Jalankan

```bash
npm run dev
```

Buka <http://localhost:3000>, daftar sebagai guru, buat kelas, lalu mulai asesmen. Untuk mencoba sesi membaca tanpa akun, buka <http://localhost:3000/coba>.

## Skrip

| Perintah                      | Kegunaan                                                                          |
| ----------------------------- | --------------------------------------------------------------------------------- |
| `npm run dev`                 | Server pengembangan (Turbopack)                                                   |
| `npm run build` / `npm start` | Build dan jalankan versi produksi                                                 |
| `npm test`                    | Uji unit Vitest                                                                   |
| `npm run lint`                | ESLint                                                                            |
| `npm run typecheck`           | Pemeriksaan tipe TypeScript                                                       |
| `npm run format`              | Rapikan kode dengan Prettier                                                      |
| `npm run seed:teks`           | Membuat ulang migrasi teks bawaan dari [`lib/teks-bawaan.ts`](lib/teks-bawaan.ts) |
| `npm run seed:demo`           | Membuat atau mengatur ulang akun dan kelas demo                                   |

## Struktur folder

```
app/
  (auth)/masuk, daftar            masuk dan daftar guru
  (app)/dasbor                    dasbor kelas
  (app)/kelas, kelas/[id]         kelola kelas dan siswa
  (app)/teks                      bank teks
  (katalog)/pojok-baca            katalog buku, terbuka tanpa akun
  (app)/pojok-baca/kelola         kelola katalog (admin)
  (app)/sesi/baru                 pilih siswa dan teks, sesi 60 detik
  (app)/sesi/hasil                periksa, koreksi, simpan
  (app)/sesi/[id]/hasil           hasil tersimpan (baca saja)
  (app)/siswa/[id]                riwayat siswa
  api/sesi                        terima transkrip, nilai ulang, simpan
  api/kelas/[id]/ekspor           unduh rekap CSV
  api/buku/cari                   cari buku di situs sumber (admin)
  laporan/[token]                 laporan orang tua lewat tautan rahasia
  coba                            mode coba tanpa akun
components/                       komponen per fitur + components/ui (shadcn)
hooks/useSpeechRecognition.ts     pembungkus Web Speech API
lib/scoring.ts                    normalisasi, penjajaran, skor
lib/supabase/                     klien Supabase untuk server dan middleware
supabase/migrations/              skema, RLS, fungsi, data bawaan
docs/                             PRD, daftar tugas, dan gambar README
```

Dokumen perencanaan: [docs/PRD.md](docs/PRD.md) dan [docs/TASKLIST.md](docs/TASKLIST.md).

## Batasan yang diketahui

- Hasil pengenalan suara bergantung pada kejelasan suara, kebisingan ruangan, dan mikrofon. Karena itu guru selalu memeriksa dan dapat mengoreksi label kata sebelum menyimpan.
- Pengenalan suara peramban dilatih terutama dengan suara orang dewasa, sehingga akurasinya pada suara anak, lafal daerah, atau bacaan yang terbata-bata bisa lebih rendah.
- Pengenalan suara membutuhkan koneksi internet.
- Penilaian hanya mencakup ketepatan dan kecepatan. Prosodi (intonasi, jeda) dan pemahaman bacaan belum dinilai.
