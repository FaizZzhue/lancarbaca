# LancarBaca

![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

Platform web asesmen kelancaran membaca nyaring untuk guru Sekolah Dasar. Siswa membaca teks selama 60 detik langsung di browser, sistem mengenali suara secara *real-time*, menyorot status tiap kata (**benar**, **salah**, **terlewat**), serta menghitung **KCPM** (kata benar per menit) dan **akurasi**. Guru dapat meninjau, mengoreksi, menyimpan hasil, dan memantau perkembangan kelas secara terstruktur.

> **Tim Mainnya Hebat** · Universitas Multi Data Palembang (IT Competition 2026, Web Development)
> Achmad Faiz Yudha Ramadhan · Wasilah Maulia

- **Demo langsung:** <https://lancarbaca.vercel.app>
- **Mode coba tanpa akun:** <https://lancarbaca.vercel.app/coba> (Chrome desktop/Android atau Safari iPhone)
- **Akun demo guru:** `demo@lancarbaca.test` (berisi kelas contoh & riwayat 6 minggu)
- **Daftar mandiri:** <https://lancarbaca.vercel.app/daftar>
- **Proposal lomba:** [`docs/WebDevelopment_MainnyaHebat_UniversitasMultiDataPalembang.pdf`](docs/WebDevelopment_MainnyaHebat_UniversitasMultiDataPalembang.pdf)

## Fitur Utama

|     | Fitur | Keterangan |
| --- | --- | --- |
| 🎙️ | **Asesmen Membaca 60 Detik** | Sorotan kata *real-time*, pengatur ukuran huruf Lexend, latar cerita lembut, koreksi guru per kata, dan verifikasi skor di server |
| 🗺️ | **Game Asesmen Peta Level** | Jalur level per siswa bergaya peta hewan mengacu pada tahap resmi **BSKAP Kemendikbudristek No. 030/P/2022** (`B1`–`C`) |
| 📊 | **Dashboard & Manajemen Kelas** | Navigasi responsif (sidebar desktop + bottom dock mobile), grafik KCPM/akurasi/tren/distribusi, tambah siswa massal, & ekspor rekap Excel (`.xlsx`) |
| ⭐ | **Gamifikasi Ramah Anak** | Bintang 1–3, lencana kemajuan pribadi tanpa ranking, layar perayaan petasan, dan Papan Kelas layar penuh untuk proyektor |
| 👪 | **Laporan Orang Tua** | Tautan rahasia bertoken (hash SHA-256) berlaku 7/30/90 hari dan dapat dicabut kapan saja, tanpa akun orang tua |
| 📖 | **Bank Teks & Pojok Baca** | 8 teks asli kelas 1–6, teks buatan guru, serta katalog buku cerita gratis dari Let's Read dan Open Library |
| 🧪 | **Mode Coba & Profil Guru** | Latihan bebas tanpa akun di `/coba` (8 cerita + Susun Kata + petasan) serta edit profil dan ganti kata sandi di `/profil` |

## Penilaian, Privasi & Browser

- **Penilaian:** Teks dinormalisasi lalu disejajarkan dengan transkrip suara memakai *Levenshtein edit distance* tingkat kata ([`lib/scoring.ts`](lib/scoring.ts)). Acuan awal KCPM kelas 2–4 (66 / 81 / 122) merujuk pada Kusumaningtyas dkk. (2025) dan dapat disesuaikan guru.
- **Privasi:** Tidak menyimpan rekaman audio (hanya teks transkrip & penilaian kata), tanpa akun siswa, dan seluruh tabel dilindungi **Row Level Security (RLS)** Supabase.
- **Dukungan Browser:** Google Chrome (desktop/Android), Microsoft Edge (desktop), dan Safari (iPhone) melalui HTTPS/`localhost`. Firefox belum mendukung Web Speech API.

## Teknologi

- **Framework:** Next.js (App Router, Server Actions, Route Handlers), React 19, TypeScript *strict*
- **Antarmuka:** Tailwind CSS 4, shadcn/ui, Framer Motion, komponen pola **React Bits**, Recharts, Lucide, font **Figtree** & **Lexend**
- **Backend & Validasi:** Supabase (PostgreSQL, Auth, RLS), Zod, ExcelJS, Vitest
- **Deployment:** Vercel

## Instalasi Lokal

Prasyarat: **Node.js 20+** dan proyek [Supabase](https://supabase.com).

```bash
git clone https://github.com/FaizZzhue/lancarbaca.git
cd lancarbaca
npm install
cp .env.example .env.local
```

1. **Migrasi Database:** Jalankan seluruh file SQL di [`supabase/migrations/`](supabase/migrations) secara berurutan di Supabase SQL Editor (atau gunakan `supabase db push`).
2. **Konfigurasi `.env.local`:**

| Variabel | Keterangan |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable key Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret key khusus server (wajib untuk simpan sesi & laporan orang tua) |
| `GOOGLE_BOOKS_API_KEY` | Opsional, pencarian Google Books di panel admin Pojok Baca |
| `OPEN_LIBRARY_KONTAK` | Opsional, email kontak untuk header pencarian Open Library |
| `DEMO_EMAIL`, `DEMO_PASSWORD` | Opsional, kredensial akun seed demo |

3. **Seed Data Demo (opsional) & Jalankan:**

```bash
npm run seed:demo
npm run dev
```

## Skrip Tersedia

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Jalankan server pengembangan (Turbopack) |
| `npm run build` / `npm start` | Build dan jalankan mode produksi |
| `npm test` | Jalankan unit test (Vitest) |
| `npm run typecheck` | Pemeriksaan tipe TypeScript (`tsc --noEmit`) |
| `npm run lint` | Pemeriksaan ESLint |
| `npm run seed:teks` | Generate ulang migrasi teks bawaan dari `constants/teks-bawaan.ts` |
| `npm run seed:demo` | Buat atau reset akun dan kelas demo |

## Struktur Proyek

```
app/                  Halaman App Router, Server Actions, & Route Handlers
components/           Komponen fitur, components/reactbits/, & components/ui/
constants/            Data statis, konfigurasi menu, ambang batas, & teks bawaan
schemas/              Skema validasi Zod
types/                Kontrak & tipe TypeScript
hooks/                Custom React hooks (Web Speech API, wake lock, navigasi)
lib/                  Fungsi murni (scoring, gamifikasi, dasbor, klien Supabase)
supabase/migrations/  Skema database, RLS, dan seed awal
```

## Lisensi

Proyek ini dirilis di bawah lisensi **[MIT](LICENSE)**.
