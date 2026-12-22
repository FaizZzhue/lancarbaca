# PRD — LancarBaca

**Versi:** 1.0 (final, disetujui 21 Des 2026) · **Tanggal:** 21 Desember 2026
**Sumber:** `Proposal/Proposal_LancarBaca.docx`, `Proposal/HANDOFF_LancarBaca.md`, `Proposal/arsitektur_lancarbaca.png`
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

### 3.2 Tujuan lomba (bobot penilaian penyisihan)
| Kriteria | Bobot | Cara PRD ini menjawabnya |
|---|---|---|
| Fungsionalitas | 30% | Alur demo P0 berjalan mulus tanpa error di produksi (Vercel + Chrome desktop & Android) |
| Tema & Problem Solving | 20% | Landing page menjelaskan masalah literasi + data; target KCPM berbasis rujukan |
| UI/UX | 20% | Desain konsisten, ramah anak di layar baca, responsif ponsel, aksesibel (penanda selain warna) |
| Kualitas Kode | 20% | TypeScript ketat, modul penilaian murni + ≥10 uji Vitest, RLS, README lengkap |
| Kreativitas | 10% | Sorotan kata real-time, koreksi guru dengan klik kata, grafik dengan garis target |

### 3.3 Kriteria "selesai" untuk pengumpulan (28 Des 2026)
- Website live di Vercel, akun demo juri berfungsi, data contoh terisi.
- Repo GitHub publik dengan README sesuai §12.
- Video demo YouTube.
- Tangkapan layar Gambar 5.1–5.6 dan Tabel 5.1 terisi untuk proposal.

## 4. Pengguna

| Peran | Akun | Kebutuhan |
|---|---|---|
| **Guru** (utama) | Ya, email + kata sandi | Kelola kelas/siswa, pilih teks, jalankan sesi, koreksi, pantau perkembangan |
| **Siswa** | Tidak | Membaca teks besar yang mudah dibaca; melihat kata mana yang perlu dilatih |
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

### 5.3 Di luar cakupan
Rekaman audio, model ASR sendiri, aplikasi seluler native, akun siswa, akun kepala sekolah, mode luring/PWA, penilaian prosodi, pertanyaan pemahaman. Semua dicatat sebagai pengembangan lanjutan (Bab 6 proposal).

## 6. Alur pengguna utama

```
Masuk → Dasbor (pilih kelas) → Mulai Asesmen
  → pilih siswa + teks → [sekali] pemberitahuan privasi → izin mikrofon
  → hitung mundur 3-2-1 → membaca (≤60 dtk, sorotan kata langsung)
  → Selesai / waktu habis → Halaman hasil (koreksi label opsional) → Simpan
  → kembali ke pilih siswa berikutnya  |  lihat Dasbor kelas / Riwayat siswa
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
- API tidak tersedia → pesan "Gunakan Google Chrome atau Microsoft Edge" dan tombol Mulai dinonaktifkan.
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

**Target KCPM bawaan:** kelas 2 = 66, kelas 3 = 81, kelas 4 = 122 (Kusumaningtyas dkk., 2025). Jenjang lain kosong. Diisi otomatis saat guru membuat kelas jenjang 2/3/4, tetap dapat diubah.

## 9. Konten bawaan dan data demo
- 8 teks bacaan **asli**: 2 untuk jenjang 1–2, 2 untuk 3–4, 2 untuk 5–6, 2 teks latihan pendek. 60–180 kata sesuai jenjang, tanpa angka, ada kata panjang, diftong (ai, au, oi), gugus konsonan (pr, tr, kl, str).
- Seed (`scripts/seed.ts`, memakai service role key): akun guru demo; satu kelas 3 berisi 12 siswa (nama panggilan fiktif); 4–6 sesi per siswa dalam 6 minggu terakhir dengan tren yang wajar (sebagian naik, beberapa di bawah target).
- Kredensial demo hanya di variabel lingkungan dan README, tidak di kode.

## 10. Persyaratan non-fungsional
- **Peramban:** Chrome & Edge (desktop dan Android). Peramban lain dapat membuka aplikasi, tetapi sesi membaca menampilkan pesan dukungan.
- **Responsif:** nyaman di ponsel Android 360 px ke atas; layar sesi membaca diutamakan untuk mode potret.
- **Aksesibilitas:** kontras WCAG AA; status kata punya penanda selain warna; navigasi keyboard pada koreksi kata; label ARIA pada kontrol.
- **Kinerja:** pembaruan sorotan terasa langsung (debounce 150 ms, `align` < 10 ms untuk teks ≤ 200 kata).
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
app/api/sesi/route.ts                 terima transkrip + durasi + koreksi, hitung ulang, simpan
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
- **Nada:** bersih, hangat, profesional untuk guru; layar baca minim gangguan untuk anak.

## 13. README (dinilai)
Deskripsi + tangkapan layar, tautan demo, akun demo, fitur, tech stack, cara menjalankan lokal (clone, `.env.local`, migrasi, seed, `npm run dev`), cara menjalankan uji, penjelasan algoritma penilaian, batasan (Chrome/Edge, akurasi ASR pada suara anak), nama tim.

## 14. Risiko dan mitigasi
| Risiko | Mitigasi |
|---|---|
| ASR salah dengar suara anak | Koreksi guru + hitung ulang di server; disebut sebagai batasan |
| Chrome memutus pengenalan saat hening | Restart otomatis di `onend` selama timer berjalan |
| Izin mikrofon / HTTPS di produksi | Deploy ke Vercel sejak hari ke-3, uji di Android nyata |
| Web Speech API tidak tersedia | Deteksi fitur + pesan dukungan |
| Waktu sangat sempit (7 hari) | P0 dulu, P1 hanya bila P0 ter-deploy; demo mulus > fitur banyak |
| Hasil interim berubah-ubah → sorotan berkedip | Debounce + animasi transisi halus; label final hanya dari transkrip final + interim terakhir saat berhenti |

## 15. Jadwal (21–28 Desember 2026)
| Hari | Tanggal | Fokus |
|---|---|---|
| 1 | Min 21 Des | Setup Next.js/Tailwind/shadcn, proyek Supabase, migrasi + RLS; `scoring.ts` + uji lulus |
| 2 | Sen 22 Des | Hook pengenalan suara + halaman sesi membaca; uji suara di Chrome |
| 3 | Sel 23 Des | Halaman hasil + koreksi, API simpan sesi, auth; **deploy pertama ke Vercel** |
| 4 | Rab 24 Des | Kelola kelas/siswa, bank teks, 8 teks bawaan |
| 5 | Kam 25 Des | Dasbor kelas, riwayat siswa, ekspor CSV, seed data demo |
| 6 | Jum 26 Des | Landing page, rapikan UI, uji ponsel, README; P1 bila sempat |
| 7 | Sab 27 Des | Video demo, tangkapan layar & Tabel 5.1, perbaikan akhir |
| — | Min 28 Des | **Batas pengumpulan** |

## 16. Keputusan (21 Des 2026)
- **D1.** Ekspor rekap kelas ke CSV naik ke P0 (F9). Impor CSV tetap P1.
- **D2.** Next.js 15 sesuai handoff.
- **D3.** Kolom `kelas.is_demo` untuk label "Data contoh".
- **D4.** Nama repo `lancarbaca`, repo GitHub publik. Akun Supabase & Vercel dikonfirmasi saat setup.
- **D5.** Huruf teks bacaan: Lexend.
