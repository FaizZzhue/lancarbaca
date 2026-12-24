import type { Label } from "./scoring";

export interface KataDemo {
  kata: string;
  labelAwal: Label;
}

/** Kalimat singkat untuk pratinjau interaktif di beranda (dari cerita Liburan di Pulau Kecil). */
export const KATA_DEMO_BERANDA: readonly KataDemo[] = [
  { kata: "Saat", labelAwal: "benar" },
  { kata: "libur", labelAwal: "benar" },
  { kata: "sekolah,", labelAwal: "benar" },
  { kata: "Sinta", labelAwal: "benar" },
  { kata: "dan", labelAwal: "benar" },
  { kata: "keluarganya", labelAwal: "salah" },
  { kata: "berlibur", labelAwal: "benar" },
  { kata: "ke", labelAwal: "benar" },
  { kata: "sebuah", labelAwal: "terlewat" },
  { kata: "pulau", labelAwal: "benar" },
  { kata: "kecil.", labelAwal: "benar" },
  { kata: "Ombak", labelAwal: "benar" },
  { kata: "bergoyang", labelAwal: "benar" },
  { kata: "pelan", labelAwal: "benar" },
  { kata: "dan", labelAwal: "benar" },
  { kata: "sejuk.", labelAwal: "benar" },
] as const;
