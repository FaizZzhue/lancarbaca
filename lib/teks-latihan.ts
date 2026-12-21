/**
 * Teks latihan pendek, ditulis asli untuk LancarBaca (bukan salinan buku/situs).
 * Dipakai di halaman /coba dan akan ikut di-seed sebagai teks bawaan (T10).
 * Aturan: tanpa angka, ada diftong (ai, au, oi) dan gugus konsonan (pr, tr, kl, str).
 */
export interface TeksLatihan {
  kode: string;
  judul: string;
  jenjang: number;
  isi: string;
}

export const TEKS_LATIHAN: TeksLatihan[] = [
  {
    kode: "latihan-taman",
    judul: "Latihan: Pagi di Taman",
    jenjang: 1,
    isi: `Pagi itu Dina bangun lebih awal. Ia membantu Ibu menyiram bunga di halaman.

Bunga mawar dan melati tumbuh subur. Seekor kupu-kupu hinggap di daun yang basah. Di pantai dekat rumah, angin bertiup sepoi.

Dina tersenyum senang. Ia berjanji akan merawat bunga setiap hari.`,
  },
  {
    kode: "latihan-layang",
    judul: "Latihan: Layang-Layang Raka",
    jenjang: 2,
    isi: `Raka suka bermain layang-layang di lapangan. Sore itu angin bertiup kencang. Layang-layang merah itu terbang tinggi sekali.

Tiba-tiba benangnya putus. Layang-layang melayang jauh ke arah sungai. Raka berlari mengejar sambil berteriak memanggil kakaknya.

Kakak datang membawa galah bambu. Mereka berhasil mengambil layang-layang dari dahan pohon. Raka tertawa lega, lalu mereka pulang bersama sebelum matahari terbenam.`,
  },
];
