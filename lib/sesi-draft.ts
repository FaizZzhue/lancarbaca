import type { SesiDraft } from "@/types/scoring";

const KUNCI = "lancarbaca:sesi-draft";

export function simpanDraft(draft: SesiDraft) {
  sessionStorage.setItem(KUNCI, JSON.stringify(draft));
}

export function bacaDraft(): SesiDraft | null {
  try {
    const raw = sessionStorage.getItem(KUNCI);
    return raw ? (JSON.parse(raw) as SesiDraft) : null;
  } catch {
    return null;
  }
}

export function hapusDraft() {
  sessionStorage.removeItem(KUNCI);
}
