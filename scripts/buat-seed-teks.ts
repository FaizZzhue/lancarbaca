/**
 * Membuat migrasi seed teks bawaan dari lib/teks-bawaan.ts.
 * Jalankan: npm run seed:teks  (menulis supabase/migrations/20261222000001_teks_bawaan.sql)
 * Idempoten: baris dengan id yang sama diperbarui, bukan diduplikasi.
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { countWords } from "../lib/scoring.ts";
import { TEKS_BAWAAN } from "../constants/teks-bawaan.ts";

const sql = (s: string) => `'${s.replace(/'/g, "''")}'`;

for (const t of TEKS_BAWAAN) {
  if (/\d/.test(t.isi)) throw new Error(`Teks "${t.judul}" memuat angka.`);
}

const baris = TEKS_BAWAAN.map(
  (t) =>
    `  (${sql(t.id)}, ${sql(t.judul)}, ${t.jenjang}, ${sql(t.isi)}, ${countWords(t.isi)}, null)`,
).join(",\n");

const isi = `-- LancarBaca: teks bacaan bawaan (dibuat_oleh null = terlihat oleh semua guru).
-- DIBUAT OTOMATIS oleh scripts/buat-seed-teks.ts dari lib/teks-bawaan.ts. Jangan diedit manual.

insert into public.teks_bacaan (id, judul, jenjang, isi, jumlah_kata, dibuat_oleh) values
${baris}
on conflict (id) do update set
  judul = excluded.judul,
  jenjang = excluded.jenjang,
  isi = excluded.isi,
  jumlah_kata = excluded.jumlah_kata;
`;

const tujuan = new URL("../supabase/migrations/20261222000001_teks_bawaan.sql", import.meta.url);
writeFileSync(tujuan, isi);
console.log(`Menulis ${TEKS_BAWAAN.length} teks ke ${fileURLToPath(tujuan)}`);
