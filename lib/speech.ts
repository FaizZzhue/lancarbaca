import type { JenisGalatSuara, SpeechRecognitionCtor, SpeechResultLike } from "@/types/scoring";

/** Konstruktor SpeechRecognition peramban, atau null bila tidak didukung. */
export function getSpeechRecognition(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const bandingkan = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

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

export function pisahkanHasil(results: ArrayLike<SpeechResultLike>): { final: string[]; interim: string[] } {
  const final: string[] = [];
  const interim: string[] = [];
  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    const teks = r.length > 0 ? r[0].transcript : "";
    (r.isFinal ? final : interim).push(teks);
  }
  return { final, interim };
}

export function klasifikasiGalat(kode: string): JenisGalatSuara | null {
  switch (kode) {
    case "no-speech":
    case "aborted":
      return null;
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

export function bolehDicobaLagi(jenis: JenisGalatSuara): boolean {
  return jenis === "izin-ditolak" || jenis === "tidak-ada-mikrofon" || jenis === "jaringan";
}

export function klasifikasiGalatMikrofon(nama: string): JenisGalatSuara {
  if (nama === "NotAllowedError" || nama === "SecurityError") return "izin-ditolak";
  if (nama === "NotFoundError" || nama === "NotReadableError" || nama === "OverconstrainedError")
    return "tidak-ada-mikrofon";
  return "lainnya";
}
