/**
 * Bagian murni (tanpa React) dari pengenalan suara: tipe minimal Web Speech API,
 * penggabungan potongan transkrip, dan pemetaan galat ke pesan Bahasa Indonesia.
 */

export interface SpeechAlternativeLike {
  transcript: string;
}
export interface SpeechResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  readonly [index: number]: SpeechAlternativeLike;
}
export interface SpeechResultEventLike {
  readonly resultIndex: number;
  readonly results: ArrayLike<SpeechResultLike>;
}
export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: SpeechResultEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  onaudiostart: (() => void) | null;
}
export type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

/** Konstruktor SpeechRecognition peramban, atau null bila tidak didukung (Firefox, Safari lama). */
export function getSpeechRecognition(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const bandingkan = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

/**
 * Gabungkan potongan transkrip menjadi satu teks.
 *
 * Chrome Android dalam mode `continuous` sering mengirim hasil kumulatif: potongan baru
 * mengulang potongan sebelumnya ("saya" → "saya suka" → "saya suka makan"). Potongan yang
 * diawali potongan sebelumnya menggantikannya, dan potongan yang sudah tercakup dibuang,
 * sehingga teks tidak terduplikasi. Di desktop, potongan biasanya tidak tumpang tindih dan
 * cukup digabung.
 */
export function gabungPotongan(potongan: readonly string[]): string {
  const out: string[] = [];
  for (const raw of potongan) {
    const p = raw.trim();
    if (!p) continue;
    const terakhir = out.at(-1);
    if (terakhir !== undefined) {
      const a = bandingkan(terakhir);
      const b = bandingkan(p);
      if (b.startsWith(a)) {
        out[out.length - 1] = p;
        continue;
      }
      if (a.startsWith(b)) continue;
    }
    out.push(p);
  }
  return out.join(" ");
}

/** Pisahkan hasil satu sesi pengenalan menjadi potongan final dan interim. */
export function pisahkanHasil(results: ArrayLike<SpeechResultLike>): {
  final: string[];
  interim: string[];
} {
  const final: string[] = [];
  const interim: string[] = [];
  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    const teks = r.length > 0 ? r[0].transcript : "";
    (r.isFinal ? final : interim).push(teks);
  }
  return { final, interim };
}

export type JenisGalatSuara =
  | "tidak-didukung"
  | "izin-ditolak"
  | "layanan-menolak"
  | "tidak-ada-mikrofon"
  | "butuh-https"
  | "jaringan"
  | "lainnya";

/** Kode galat SpeechRecognition → jenis galat; null untuk galat yang aman diabaikan. */
export function klasifikasiGalat(kode: string): JenisGalatSuara | null {
  switch (kode) {
    case "no-speech":
    case "aborted":
      return null; // hening atau dihentikan sendiri; pengenalan dimulai ulang
    case "not-allowed":
    case "service-not-allowed":
      return "izin-ditolak";
    case "audio-capture":
      return "tidak-ada-mikrofon";
    case "network":
      return "jaringan";
    case "language-not-supported":
      return "tidak-didukung";
    default:
      return "lainnya";
  }
}

/** Galat yang sering hanya sesaat (layanan sibuk, jaringan putus-putus), layak dicoba lagi. */
export function bolehDicobaLagi(jenis: JenisGalatSuara): boolean {
  return jenis === "izin-ditolak" || jenis === "tidak-ada-mikrofon" || jenis === "jaringan";
}

/** Galat getUserMedia (DOMException.name) → jenis galat. */
export function klasifikasiGalatMikrofon(nama: string): JenisGalatSuara {
  if (nama === "NotAllowedError" || nama === "SecurityError") return "izin-ditolak";
  if (nama === "NotFoundError" || nama === "NotReadableError" || nama === "OverconstrainedError")
    return "tidak-ada-mikrofon";
  return "lainnya";
}

export const PESAN_GALAT: Record<JenisGalatSuara, { judul: string; isi: string }> = {
  "tidak-didukung": {
    judul: "Peramban belum didukung",
    isi: "Gunakan Chrome atau Edge di laptop, Chrome di Android, atau Safari di iPhone untuk menjalankan sesi membaca.",
  },
  "izin-ditolak": {
    judul: "Izin mikrofon ditolak",
    isi: "Klik ikon gembok di samping alamat situs, izinkan Mikrofon, lalu muat ulang halaman.",
  },
  "layanan-menolak": {
    judul: "Pengenalan suara belum bisa dimulai",
    isi: "Izin situs sudah ada, tetapi layanan suara di perangkat ini masih menolak. Tunggu sekitar satu menit atau muat ulang halaman, lalu coba lagi. Bila tetap gagal di Android, izinkan Mikrofon untuk aplikasi Google di pengaturan HP.",
  },
  "tidak-ada-mikrofon": {
    judul: "Mikrofon tidak ditemukan",
    isi: "Pastikan mikrofon terpasang dan tidak sedang dipakai aplikasi lain, lalu coba lagi.",
  },
  "butuh-https": {
    judul: "Koneksi tidak aman",
    isi: "Mikrofon hanya dapat dipakai di situs HTTPS. Buka LancarBaca melalui alamat https://.",
  },
  jaringan: {
    judul: "Koneksi internet terputus",
    isi: "Pengenalan suara membutuhkan internet. Periksa koneksi, lalu coba lagi.",
  },
  lainnya: {
    judul: "Pengenalan suara berhenti",
    isi: "Terjadi kendala pada pengenalan suara. Coba mulai ulang sesi.",
  },
};
