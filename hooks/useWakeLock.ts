"use client";

import { useEffect } from "react";

/** Jaga layar tetap menyala selama `aktif` (Screen Wake Lock API; diabaikan bila tidak didukung). */
export function useWakeLock(aktif: boolean) {
  useEffect(() => {
    if (!aktif || typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let batal = false;
    navigator.wakeLock
      .request("screen")
      .then((l) => {
        if (batal) void l.release();
        else lock = l;
      })
      .catch(() => {});
    return () => {
      batal = true;
      void lock?.release();
    };
  }, [aktif]);
}
