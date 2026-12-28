const KUNCI = "lancarbaca:privasi-v2";

export function privasiSudahDisetujui(): boolean {
  try {
    return localStorage.getItem(KUNCI) === "ya";
  } catch {
    return false;
  }
}

export function setujuiPrivasi(): void {
  try {
    localStorage.setItem(KUNCI, "ya");
  } catch {
    // Mode privat peramban: dialog tetap ditampilkan pada sesi berikutnya.
  }
}
