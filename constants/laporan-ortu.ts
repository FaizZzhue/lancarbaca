import type { KondisiBaca } from "@/types/gamifikasi";

export const MASA_BERLAKU = [7, 30, 90] as const;
export const MASA_BERLAKU_BAWAAN = 30;
export const MAKS_SESI_GRAFIK = 10;
export const MAKS_KATA_LATIHAN = 10;
export const AKURASI_CUKUP = 90;

export const SARAN: Record<KondisiBaca, readonly string[]> = {
  "akurasi-rendah": [
    "Pilih bacaan yang pendek dan mudah. Membaca pelan dengan benar lebih penting daripada cepat.",
    "Bacakan satu kalimat lebih dulu, lalu minta anak menirukan sambil menunjuk katanya.",
    "Bila ada kata yang keliru, sebutkan bunyinya dengan tenang, lalu ulangi kalimatnya bersama.",
  ],
  "bawah-target": [
    "Minta anak membaca nyaring sekitar 10 menit setiap hari, di waktu yang sama.",
    "Baca teks pendek yang sama dua atau tiga kali. Biasanya bacaan kedua terasa lebih lancar.",
    "Baca bersama-sama dengan suara keras agar anak mengikuti irama dan jeda kalimat.",
  ],
  lancar: [
    "Biarkan anak memilih sendiri buku yang disukainya, termasuk yang sedikit lebih menantang.",
    "Setelah membaca, minta anak menceritakan kembali isinya dengan kata-katanya sendiri.",
    "Ajak anak membacakan cerita untuk adik, kakek, atau nenek.",
  ],
};
