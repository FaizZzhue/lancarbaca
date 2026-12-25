import { createHash, randomBytes } from "node:crypto";

const BENTUK_TOKEN = /^[A-Za-z0-9_-]{43}$/;

export function buatToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function bentukTokenSah(token: string): boolean {
  return BENTUK_TOKEN.test(token);
}

export function alamatDasar(env: Record<string, string | undefined>, asalPermintaan: string): string {
  const alamat =
    env.SITE_URL ||
    (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    asalPermintaan;
  return alamat.replace(/\/+$/, "");
}
