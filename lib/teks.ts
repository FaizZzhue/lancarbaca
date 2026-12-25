import { countWords } from "@/lib/scoring";
import type { AnalisisTeks } from "@/types/domain";

export function analisisTeks(isi: string): AnalisisTeks {
  return { jumlahKata: countWords(isi), adaAngka: /\d/.test(isi) };
}

/** Rapikan isi: seragamkan baris baru, buang spasi di ujung baris, maksimal satu baris kosong. */
export function rapikanIsi(isi: string): string {
  return isi
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((b) => b.trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
