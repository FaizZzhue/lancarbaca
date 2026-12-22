import { createHash, randomBytes } from "node:crypto";

/** Token tautan orang tua (hanya di server). Basis data hanya menyimpan hash-nya. */

const BENTUK_TOKEN = /^[A-Za-z0-9_-]{43}$/;

/** Token acak 32 byte dalam base64url (43 karakter). */
export const buatToken = () => randomBytes(32).toString("base64url");

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export const bentukTokenSah = (token: string) => BENTUK_TOKEN.test(token);

/**
 * Alamat dasar tautan laporan: SITE_URL bila diisi, domain produksi Vercel bila ada,
 * selain itu asal permintaan (pengembangan lokal).
 */
export function alamatDasar(
  env: Record<string, string | undefined>,
  asalPermintaan: string,
): string {
  const alamat =
    env.SITE_URL ||
    (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    asalPermintaan;
  return alamat.replace(/\/+$/, "");
}
