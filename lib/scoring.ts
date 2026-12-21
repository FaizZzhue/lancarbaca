/**
 * Modul penilaian LancarBaca.
 *
 * Fungsi murni tanpa ketergantungan React/Supabase, dipakai bersama oleh klien
 * (sorotan kata langsung dan koreksi guru) dan server (hitung ulang skor sebelum disimpan).
 *
 * Alur: tokenizeReference(isi) + transkrip → align() → applyCorrections() → rescore()
 */

export type Label = "benar" | "salah" | "terlewat" | "belum_dibaca";
/** Label yang boleh dipilih guru saat koreksi. */
export type LabelKoreksi = Exclude<Label, "belum_dibaca">;

export const LABEL_KOREKSI: readonly LabelKoreksi[] = ["benar", "salah", "terlewat"] as const;

/** Satu kata pada teks acuan. */
export interface RefToken {
  /** Indeks 0..n-1 di antara kata yang dinilai. */
  urutan: number;
  /** Bentuk asli untuk ditampilkan, termasuk tanda baca ("Budi,"). */
  tampil: string;
  /** Bentuk ternormalisasi untuk dibandingkan ("budi"). */
  token: string;
  /** Indeks paragraf, untuk menjaga tata letak teks saat ditampilkan. */
  paragraf: number;
}

export interface WordResult extends RefToken {
  /** Kata transkrip yang dipasangkan; null bila terlewat/belum dibaca. */
  kataTerbaca: string | null;
  label: Label;
  dikoreksiGuru: boolean;
}

export interface Insertion {
  /** Kata sisipan muncul setelah kata acuan dengan urutan ini (-1 = sebelum kata pertama). */
  setelahUrutan: number;
  kata: string;
}

export interface Alignment {
  words: WordResult[];
  insertions: Insertion[];
  /** Urutan kata acuan terakhir berlabel benar/salah; -1 bila belum ada. */
  posisiTerakhir: number;
}

export interface Koreksi {
  urutan: number;
  label: LabelKoreksi;
}

export interface Skor {
  jumlahBenar: number;
  jumlahSalah: number;
  jumlahTerlewat: number;
  jumlahBelumDibaca: number;
  durasiDetik: number;
  /** Kata benar per menit, dibulatkan ke bilangan bulat. */
  kcpm: number;
  /** Persentase 0–100, dibulatkan satu desimal. */
  akurasi: number;
}

/* -------------------------------------------------------------------------- */
/* Normalisasi                                                                */
/* -------------------------------------------------------------------------- */

const SATUAN = [
  "nol",
  "satu",
  "dua",
  "tiga",
  "empat",
  "lima",
  "enam",
  "tujuh",
  "delapan",
  "sembilan",
] as const;

/** Bilangan 0–100 → kata bahasa Indonesia ("17" → "tujuh belas"). */
export function angkaKeKata(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 100) {
    throw new RangeError(`angkaKeKata hanya mendukung 0–100, diberi ${n}`);
  }
  if (n < 10) return SATUAN[n];
  if (n === 10) return "sepuluh";
  if (n === 11) return "sebelas";
  if (n < 20) return `${SATUAN[n - 10]} belas`;
  if (n === 100) return "seratus";
  const puluhan = Math.floor(n / 10);
  const sisa = n % 10;
  return `${SATUAN[puluhan]} puluh${sisa ? ` ${SATUAN[sisa]}` : ""}`;
}

/**
 * Normalisasi satu kata menjadi token pembanding.
 * - huruf kecil, buang tanda baca
 * - kata ulang "kupu-kupu" / "kupu2" → "kupukupu"
 * - angka 0–100 → kata, digabung tanpa spasi ("17" → "tujuhbelas")
 * Mengembalikan string kosong bila tidak ada huruf/angka tersisa.
 */
export function normalizeWord(raw: string): string {
  let w = raw.normalize("NFKC").toLowerCase();
  // Pertahankan huruf, angka, dan tanda hubung; buang sisanya.
  w = w.replace(/[^\p{L}\p{N}-]+/gu, "");
  // Tanda hubung (kata ulang, "se-") dilebur.
  w = w.replace(/-+/g, "");
  if (w === "") return "";

  if (/^\d+$/.test(w)) {
    const n = Number(w);
    return n <= 100 ? angkaKeKata(n).replace(/ /g, "") : w;
  }
  // Penulisan informal kata ulang: "kupu2" → "kupukupu".
  const ulang = /^(\p{L}+)2$/u.exec(w);
  if (ulang) return ulang[1] + ulang[1];
  return w;
}

/**
 * Pecah transkrip menjadi token. Angka ditulis ulang menjadi kata terpisah
 * ("23" → "dua", "puluh", "tiga") agar sama dengan ucapan yang ditranskrip sebagai kata.
 */
export function tokenizeTranscript(transkrip: string): string[] {
  const out: string[] = [];
  for (const raw of transkrip.split(/\s+/)) {
    const digits = raw.replace(/[^\p{L}\p{N}]+/gu, "");
    if (/^\d+$/.test(digits) && Number(digits) <= 100) {
      out.push(...angkaKeKata(Number(digits)).split(" "));
      continue;
    }
    const t = normalizeWord(raw);
    if (t) out.push(t);
  }
  return out;
}

/** Pecah teks acuan menjadi kata yang dinilai, mempertahankan bentuk asli dan paragraf. */
export function tokenizeReference(isi: string): RefToken[] {
  const tokens: RefToken[] = [];
  const paragraf = isi
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  paragraf.forEach((p, pi) => {
    for (const tampil of p.split(/\s+/)) {
      const token = normalizeWord(tampil);
      if (token) tokens.push({ urutan: tokens.length, tampil, token, paragraf: pi });
    }
  });
  return tokens;
}

/** Jumlah kata yang dinilai dalam teks (dipakai untuk kolom teks_bacaan.jumlah_kata). */
export function countWords(isi: string): number {
  return tokenizeReference(isi).length;
}

/* -------------------------------------------------------------------------- */
/* Penjajaran                                                                 */
/* -------------------------------------------------------------------------- */

/** Maksimum token transkrip yang boleh digabung menjadi satu kata acuan ("kupu"+"kupu"). */
const MAKS_GABUNG = 3;
const TANPA_GABUNG: readonly number[] = [];

/**
 * Biaya tambahan sangat kecil sebagai pemutus seri: di antara penjajaran dengan jumlah
 * kesalahan yang sama, pilih yang memasangkan kata paling mirip hurufnya
 * ("bangun lebih" dibaca "bangung" → bangun salah, lebih terlewat; bukan sebaliknya).
 * Totalnya selalu < 1, sehingga tidak pernah mengubah jumlah kesalahan minimum.
 */
const EPS = 1e-4;
const BIAYA_HAPUS = 1 + EPS;
const BIAYA_SISIP = 1 + EPS;

/** Jarak Levenshtein tingkat huruf, dinormalkan ke 0–1. */
function jarakHuruf(a: string, b: string): number {
  if (a === b) return 0;
  const maks = Math.max(a.length, b.length);
  let prev = Array.from({ length: b.length + 1 }, (_, k) => k);
  for (let x = 1; x <= a.length; x++) {
    const cur = [x];
    for (let y = 1; y <= b.length; y++) {
      cur[y] = Math.min(prev[y] + 1, cur[y - 1] + 1, prev[y - 1] + (a[x - 1] === b[y - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length] / maks;
}

const biayaGanti = (a: string, b: string) => 1 + EPS * jarakHuruf(a, b);
/** Jumlah kesalahan (bagian bulat) dari biaya berpemutus seri. */
const bulat = (biaya: number) => Math.floor(biaya + 1e-9);

type Langkah =
  | { jenis: "cocok"; panjang: number } // panjang > 1 = gabungan token
  | { jenis: "ganti" }
  | { jenis: "hapus" }
  | { jenis: "sisip" };

/**
 * Jajarkan teks acuan dengan transkrip memakai jarak Levenshtein tingkat kata
 * (substitusi = sisipan = penghapusan = 1, ditambah pemutus seri kemiripan huruf).
 *
 * Akhir teks acuan bebas biaya: siswa boleh berhenti di tengah teks, dan kata
 * setelah posisi terakhir yang dicapai berlabel `belum_dibaca`, bukan kesalahan.
 */
export function align(ref: RefToken[] | string, transkrip: string | string[]): Alignment {
  const refTokens = typeof ref === "string" ? tokenizeReference(ref) : ref;
  const hyp = typeof transkrip === "string" ? tokenizeTranscript(transkrip) : transkrip;
  const n = refTokens.length;
  const m = hyp.length;
  const r = refTokens.map((t) => t.token);

  // D[i][j] = biaya minimum menjajarkan r[0..i) dengan hyp[0..j)
  const D: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = 0; i <= n; i++) D[i][0] = i * BIAYA_HAPUS;
  for (let j = 0; j <= m; j++) D[0][j] = j * BIAYA_SISIP;

  // Biaya substitusi disimpan per pasangan kata (teks anak banyak mengulang kata).
  const cacheGanti = new Map<string, number>();
  const ganti = (a: string, b: string) => {
    const key = `${a}\u0000${b}`;
    let v = cacheGanti.get(key);
    if (v === undefined) cacheGanti.set(key, (v = biayaGanti(a, b)));
    return v;
  };
  /** Jumlah token transkrip (berakhir di j) yang bila digabung sama dengan r[i-1]; kosong bila tidak ada. */
  const panjangGabung = (i: number, j: number) => {
    const target = r[i - 1];
    if (!target.endsWith(hyp[j - 1]) || target === hyp[j - 1]) return TANPA_GABUNG;
    const out: number[] = [];
    let gabungan = hyp[j - 1];
    for (let k = 2; k <= MAKS_GABUNG && k <= j; k++) {
      gabungan = hyp[j - k] + gabungan;
      if (gabungan === target) out.push(k);
      if (gabungan.length >= target.length) break;
    }
    return out;
  };

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      let best =
        r[i - 1] === hyp[j - 1] ? D[i - 1][j - 1] : D[i - 1][j - 1] + ganti(r[i - 1], hyp[j - 1]);
      best = Math.min(best, D[i - 1][j] + BIAYA_HAPUS, D[i][j - 1] + BIAYA_SISIP);
      for (const k of panjangGabung(i, j)) best = Math.min(best, D[i - 1][j - k]);
      D[i][j] = best;
    }
  }

  // Posisi akhir di teks acuan: biaya minimum atas semua prefiks.
  // Bila seri, pilih prefiks terpanjang (kata yang sedang dicoba dihitung sudah dicapai).
  let iAkhir = 0;
  for (let i = 0; i <= n; i++) if (bulat(D[i][m]) <= bulat(D[iAkhir][m])) iAkhir = i;

  // Backtrace, utamakan kecocokan.
  const langkah: Langkah[] = [];
  let i = iAkhir;
  let j = m;
  while (i > 0 || j > 0) {
    const cur = D[i][j];
    if (i > 0 && j > 0 && r[i - 1] === hyp[j - 1] && cur === D[i - 1][j - 1]) {
      langkah.push({ jenis: "cocok", panjang: 1 });
      i--;
      j--;
      continue;
    }
    const gabung =
      i > 0 && j > 0 ? (panjangGabung(i, j).find((k) => cur === D[i - 1][j - k]) ?? 0) : 0;
    if (gabung) {
      langkah.push({ jenis: "cocok", panjang: gabung });
      i--;
      j -= gabung;
    } else if (i > 0 && j > 0 && cur === D[i - 1][j - 1] + ganti(r[i - 1], hyp[j - 1])) {
      langkah.push({ jenis: "ganti" });
      i--;
      j--;
    } else if (i > 0 && cur === D[i - 1][j] + BIAYA_HAPUS) {
      langkah.push({ jenis: "hapus" });
      i--;
    } else {
      langkah.push({ jenis: "sisip" });
      j--;
    }
  }
  langkah.reverse();

  const words: WordResult[] = refTokens.map((t) => ({
    ...t,
    kataTerbaca: null,
    label: "belum_dibaca",
    dikoreksiGuru: false,
  }));
  const insertions: Insertion[] = [];
  let ri = 0;
  let hj = 0;
  for (const l of langkah) {
    switch (l.jenis) {
      case "cocok":
        words[ri].label = "benar";
        words[ri].kataTerbaca = hyp.slice(hj, hj + l.panjang).join(" ");
        ri++;
        hj += l.panjang;
        break;
      case "ganti":
        words[ri].label = "salah";
        words[ri].kataTerbaca = hyp[hj];
        ri++;
        hj++;
        break;
      case "hapus":
        words[ri].label = "terlewat";
        ri++;
        break;
      case "sisip":
        insertions.push({ setelahUrutan: ri - 1, kata: hyp[hj] });
        hj++;
        break;
    }
  }

  return { words: tandaiBelumDibaca(words), insertions, posisiTerakhir: posisiTerakhir(words) };
}

/** Urutan kata terakhir berlabel benar/salah, atau -1. */
export function posisiTerakhir(words: Pick<WordResult, "label">[]): number {
  for (let k = words.length - 1; k >= 0; k--) {
    if (words[k].label === "benar" || words[k].label === "salah") return k;
  }
  return -1;
}

/**
 * Tegakkan aturan posisi: kata yang tidak dikoreksi guru setelah posisi terakhir
 * berlabel `belum_dibaca`, dan sebelum posisi itu `belum_dibaca` menjadi `terlewat`.
 * Label pilihan guru tidak pernah diubah.
 */
function tandaiBelumDibaca(words: WordResult[]): WordResult[] {
  const pos = posisiTerakhir(words);
  return words.map((w) => {
    if (w.dikoreksiGuru) return w;
    if (w.urutan > pos && w.label === "terlewat") return { ...w, label: "belum_dibaca" };
    if (w.urutan < pos && w.label === "belum_dibaca") return { ...w, label: "terlewat" };
    return w;
  });
}

/* -------------------------------------------------------------------------- */
/* Koreksi guru & skor                                                        */
/* -------------------------------------------------------------------------- */

/** Terapkan koreksi guru. Kata ditandai `dikoreksiGuru` bila labelnya berubah dari hasil mesin. */
export function applyCorrections(alignment: Alignment, koreksi: Koreksi[]): Alignment {
  const peta = new Map(koreksi.map((k) => [k.urutan, k.label]));
  const words = alignment.words.map((w) => {
    const label = peta.get(w.urutan);
    if (label === undefined || label === w.label) return w;
    return { ...w, label, dikoreksiGuru: true };
  });
  const final = tandaiBelumDibaca(words);
  return { ...alignment, words: final, posisiTerakhir: posisiTerakhir(final) };
}

/**
 * Hitung skor dari label akhir.
 *   KCPM    = benar / (durasiDetik / 60)
 *   Akurasi = benar / (benar + salah + terlewat) × 100%   (belum_dibaca tidak dihitung)
 */
export function rescore(labels: (Label | Pick<WordResult, "label">)[], durasiDetik: number): Skor {
  let jumlahBenar = 0;
  let jumlahSalah = 0;
  let jumlahTerlewat = 0;
  let jumlahBelumDibaca = 0;
  for (const item of labels) {
    const label = typeof item === "string" ? item : item.label;
    if (label === "benar") jumlahBenar++;
    else if (label === "salah") jumlahSalah++;
    else if (label === "terlewat") jumlahTerlewat++;
    else jumlahBelumDibaca++;
  }
  const durasi = Number.isFinite(durasiDetik) && durasiDetik > 0 ? durasiDetik : 0;
  const kcpm = durasi > 0 ? Math.round(jumlahBenar / (durasi / 60)) : 0;
  const dinilai = jumlahBenar + jumlahSalah + jumlahTerlewat;
  const akurasi = dinilai > 0 ? Math.round((jumlahBenar / dinilai) * 1000) / 10 : 0;
  return {
    jumlahBenar,
    jumlahSalah,
    jumlahTerlewat,
    jumlahBelumDibaca,
    durasiDetik: durasi,
    kcpm,
    akurasi,
  };
}

/** Satu langkah lengkap yang dipakai server: jajarkan, terapkan koreksi, hitung skor. */
export function nilaiSesi(
  isi: string,
  transkrip: string,
  durasiDetik: number,
  koreksi: Koreksi[] = [],
): { alignment: Alignment; skor: Skor } {
  const alignment = applyCorrections(align(isi, transkrip), koreksi);
  return { alignment, skor: rescore(alignment.words, durasiDetik) };
}
