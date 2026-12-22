/**
 * Data demo untuk juri: akun guru demo, satu kelas 3 (is_demo) berisi 12 siswa fiktif,
 * dan 4–6 sesi per siswa dalam 6 minggu terakhir dengan tren yang wajar.
 *
 * Jalankan: npm run seed:demo   (membaca .env.local)
 * Butuh: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, DEMO_EMAIL, DEMO_PASSWORD.
 *
 * Idempoten: bila akun demo sudah ada, kata sandinya diperbarui dan kelas lamanya dihapus
 * lalu dibuat ulang, sehingga data demo selalu kembali ke keadaan awal.
 *
 * Setiap sesi dibuat dari bacaan simulasi (sebagian kata keliru atau terlewat), lalu dinilai
 * dengan mesin penilaian yang sama dengan aplikasi (nilaiSesi) dan disimpan lewat simpan_sesi,
 * sehingga skor dan detail katanya konsisten dengan sesi sungguhan.
 */
import { createClient } from "@supabase/supabase-js";
import { nilaiSesi, tokenizeReference } from "../lib/scoring.ts";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KUNCI = process.env.SUPABASE_SERVICE_ROLE_KEY;
const EMAIL = process.env.DEMO_EMAIL?.trim();
const SANDI = process.env.DEMO_PASSWORD?.trim();
if (!URL || !KUNCI || !EMAIL || !SANDI) {
  console.error(
    "Isi NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, DEMO_EMAIL, dan DEMO_PASSWORD di .env.local.",
  );
  process.exit(1);
}

const db = createClient(URL, KUNCI, { auth: { persistSession: false, autoRefreshToken: false } });

const GURU = { nama: "Bu Sari Wulandari", sekolah: "SD Negeri Contoh Palembang" };
/** Target bintang di atas perolehan sebulan (sekitar 60), agar bilah kemajuannya terlihat berjalan. */
const KELAS = {
  nama_kelas: "3A",
  jenjang: 3,
  target_kcpm: 81,
  target_bintang: 80,
  is_demo: true,
};

/** Teks bawaan yang dipakai bergantian (lihat lib/teks-bawaan.ts). */
const TEKS = {
  pasar: "b0a7e5a0-0000-4000-8000-000000000004", // kelas 2
  pulau: "b0a7e5a0-0000-4000-8000-000000000005", // kelas 3
  surya: "b0a7e5a0-0000-4000-8000-000000000006", // kelas 4
};
const URUTAN_TEKS = [TEKS.pasar, TEKS.pulau, TEKS.pulau, TEKS.surya, TEKS.pulau, TEKS.surya];

/**
 * Profil siswa fiktif: KCPM awal, kenaikan per sesi, akurasi awal (%), jumlah sesi.
 * Dipilih agar ada yang jauh di atas target, mendekati target, dan beberapa di bawahnya,
 * serta agar bintang dan lencana (F10) beragam, termasuk Naik Terus dan Capai Target.
 */
const SISWA: { nama: string; awal: number; naik: number; akurasi: number; sesi: number }[] = [
  { nama: "Alya", awal: 82, naik: 4, akurasi: 93, sesi: 6 },
  { nama: "Bima", awal: 48, naik: 3, akurasi: 82, sesi: 5 },
  { nama: "Citra", awal: 95, naik: 3, akurasi: 96, sesi: 5 },
  { nama: "Dimas", awal: 60, naik: 5, akurasi: 86, sesi: 6 },
  { nama: "Eka", awal: 70, naik: 3, akurasi: 90, sesi: 4 },
  { nama: "Fajar", awal: 38, naik: 1, akurasi: 76, sesi: 6 },
  { nama: "Gita", awal: 74, naik: 4, akurasi: 92, sesi: 5 },
  { nama: "Hafiz", awal: 88, naik: 2, akurasi: 94, sesi: 4 },
  { nama: "Intan", awal: 55, naik: 6, akurasi: 85, sesi: 6 },
  { nama: "Joko", awal: 66, naik: 2, akurasi: 88, sesi: 5 },
  { nama: "Kirana", awal: 101, naik: 3, akurasi: 97, sesi: 4 },
  { nama: "Lutfi", awal: 52, naik: 4, akurasi: 84, sesi: 5 },
];

/** Pembangkit acak dengan benih, agar data demo sama setiap kali dijalankan. */
function mulberry32(benih: number) {
  return () => {
    benih |= 0;
    benih = (benih + 0x6d2b79f5) | 0;
    let t = Math.imul(benih ^ (benih >>> 15), 1 | benih);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const acak = mulberry32(20261225);
const antara = (a: number, b: number) => a + acak() * (b - a);

/** Kata yang keliru diucapkan: ubah satu huruf atau potong akhir kata. */
function keliru(kata: string): string {
  const vokal = "aiueo";
  const i = kata.search(/[aiueo](?!.*[aiueo])/); // vokal terakhir
  if (i > 0 && acak() < 0.6) {
    const ganti = vokal[(vokal.indexOf(kata[i]) + 1 + Math.floor(acak() * 4)) % 5];
    return kata.slice(0, i) + ganti + kata.slice(i + 1);
  }
  return kata.slice(0, Math.max(2, kata.length - 2));
}

/** Simulasikan satu bacaan: kembalikan transkrip dan durasi. */
function bacaan(isi: string, kcpm: number, akurasi: number) {
  const kata = tokenizeReference(isi).map((t) => t.token);
  const pGalat = 1 - akurasi / 100;
  const lajuBaca = kcpm / (akurasi / 100); // kata dicoba per menit
  const dicoba = Math.min(kata.length, Math.round(lajuBaca));
  const durasi =
    dicoba < kata.length
      ? 60
      : Math.min(60, Math.max(20, Math.round((kata.length / lajuBaca) * 600) / 10));

  const keluar: string[] = [];
  for (const k of kata.slice(0, dicoba)) {
    const r = acak();
    if (r < pGalat * 0.65 && k.length > 2) keluar.push(keliru(k));
    else if (r < pGalat)
      continue; // terlewat
    else keluar.push(k);
  }
  return { transkrip: keluar.join(" "), durasi };
}

/** Tanggal sesi: hari sekolah, pukul 07.30–11.00 WIB, tersebar dalam 6 minggu terakhir. */
function tanggalSesi(ke: number, jumlah: number, geser: number): string {
  const hariLalu = Math.round(
    42 - ((ke * 40) / Math.max(1, jumlah - 1)) * (1 - geser / 40) + antara(-1, 1),
  );
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - Math.max(1, hariLalu));
  while ([0, 6].includes(d.getUTCDay())) d.setUTCDate(d.getUTCDate() - 1);
  d.setUTCHours(0, 30 + Math.floor(antara(0, 210)), 0, 0); // 07.30–11.00 WIB = 00.30–04.00 UTC
  return d.toISOString();
}

async function akunDemo(): Promise<string> {
  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const ada = data.users.find((u) => u.email?.toLowerCase() === EMAIL!.toLowerCase());
    if (ada) {
      const { error: e } = await db.auth.admin.updateUserById(ada.id, {
        password: SANDI,
        email_confirm: true,
        user_metadata: GURU,
      });
      if (e) throw e;
      await db.from("guru").update(GURU).eq("id", ada.id);
      return ada.id;
    }
    if (data.users.length < 200) break;
  }
  const { data, error } = await db.auth.admin.createUser({
    email: EMAIL,
    password: SANDI,
    email_confirm: true,
    user_metadata: GURU,
  });
  if (error) throw error;
  return data.user.id;
}

async function main() {
  const guruId = await akunDemo();
  console.log(`Akun demo siap: ${EMAIL}`);

  const { error: eHapus } = await db.from("kelas").delete().eq("guru_id", guruId);
  if (eHapus) throw eHapus;

  const { data: kelas, error: eKelas } = await db
    .from("kelas")
    .insert({ ...KELAS, guru_id: guruId })
    .select("id")
    .single();
  if (eKelas) throw eKelas;

  const { data: siswa, error: eSiswa } = await db
    .from("siswa")
    .insert(
      SISWA.map((s, i) => ({ kelas_id: kelas.id, nama_panggilan: s.nama, nomor_absen: i + 1 })),
    )
    .select("id, nomor_absen");
  if (eSiswa) throw eSiswa;

  const { data: teks, error: eTeks } = await db
    .from("teks_bacaan")
    .select("id, isi")
    .in("id", Object.values(TEKS));
  if (eTeks) throw eTeks;
  const isiTeks = new Map(teks.map((t) => [t.id, t.isi as string]));
  if (isiTeks.size !== 3)
    throw new Error("Teks bawaan belum ada. Jalankan migrasi teks bawaan dulu.");

  let jumlahSesi = 0;
  for (const [i, profil] of SISWA.entries()) {
    const siswaId = siswa.find((s) => s.nomor_absen === i + 1)!.id;
    for (let ke = 0; ke < profil.sesi; ke++) {
      const teksId = URUTAN_TEKS[(ke + i) % URUTAN_TEKS.length];
      const isi = isiTeks.get(teksId)!;
      const kcpm = profil.awal + profil.naik * ke + antara(-4, 4);
      const akurasi = Math.min(99, profil.akurasi + ke * 0.8 + antara(-1.5, 1.5));
      const { transkrip, durasi } = bacaan(isi, kcpm, akurasi);
      const { alignment, skor } = nilaiSesi(isi, transkrip, durasi, []);

      const { data: sesiId, error: eSimpan } = await db.rpc("simpan_sesi", {
        p_guru_id: guruId,
        p_siswa_id: siswaId,
        p_teks_id: teksId,
        p_durasi_detik: skor.durasiDetik,
        p_kcpm: skor.kcpm,
        p_akurasi: skor.akurasi,
        p_jumlah_benar: skor.jumlahBenar,
        p_jumlah_salah: skor.jumlahSalah,
        p_jumlah_terlewat: skor.jumlahTerlewat,
        p_transkrip: transkrip,
        p_detail: alignment.words.map((w) => ({
          urutan: w.urutan,
          kata_acuan: w.tampil,
          kata_terbaca: w.kataTerbaca,
          label: w.label,
          dikoreksi_guru: w.dikoreksiGuru,
        })),
      });
      if (eSimpan) throw eSimpan;

      const { error: eTanggal } = await db
        .from("sesi_asesmen")
        .update({ tanggal: tanggalSesi(ke, profil.sesi, i % 5) })
        .eq("id", sesiId);
      if (eTanggal) throw eTanggal;
      jumlahSesi++;
    }
  }

  console.log(`Kelas ${KELAS.nama_kelas}: ${SISWA.length} siswa, ${jumlahSesi} sesi.`);
}

main().catch((e) => {
  console.error("Seed demo gagal:", e.message ?? e);
  process.exit(1);
});
