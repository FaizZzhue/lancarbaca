/** Teks latihan pendek untuk halaman /coba; diambil dari teks bawaan agar tidak ganda. */
import { TEKS_BAWAAN, type TeksBawaan } from "./teks-bawaan";

export type TeksLatihan = TeksBawaan;

export const TEKS_LATIHAN: TeksLatihan[] = TEKS_BAWAAN.filter((t) => t.latihan);
