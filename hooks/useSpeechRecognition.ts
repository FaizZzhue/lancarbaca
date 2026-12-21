"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  gabungPotongan,
  getSpeechRecognition,
  klasifikasiGalat,
  pisahkanHasil,
  type JenisGalatSuara,
  type SpeechRecognitionLike,
} from "@/lib/speech";

export type StatusPengenalan = "diam" | "mendengar" | "berhenti";

/** Batas mulai ulang beruntun dalam jendela waktu singkat, untuk mencegah putaran tanpa akhir. */
const MAKS_MULAI_ULANG = 8;
const JENDELA_MULAI_ULANG_MS = 4000;
/** Waktu tunggu hasil final setelah stop() sebelum menyerah. */
const BATAS_TUNGGU_STOP_MS = 1500;

const berlanggananKosong = () => () => {};

/**
 * Pengenalan suara berkelanjutan dengan Web Speech API.
 *
 * - `continuous` + `interimResults`, bahasa `id-ID`.
 * - Chrome menghentikan sesi setelah hening; selama masih aktif, pengenalan dimulai ulang
 *   otomatis di `onend` dan transkrip sebelumnya tetap disimpan.
 * - `transkrip` = gabungan hasil final + interim terbaru, diperbarui setiap ada hasil.
 * - `stop()` mengembalikan transkrip akhir setelah peramban mengirim hasil terakhir.
 */
export function useSpeechRecognition({ lang = "id-ID" }: { lang?: string } = {}) {
  const didukung = useSyncExternalStore(
    berlanggananKosong,
    () => getSpeechRecognition() !== null,
    () => true, // saat render server, anggap didukung agar tidak berkedip
  );

  const [status, setStatus] = useState<StatusPengenalan>("diam");
  const [transkrip, setTranskrip] = useState("");
  const [galat, setGalat] = useState<JenisGalatSuara | null>(null);

  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const aktifRef = useRef(false);
  const tersimpanRef = useRef<string[]>([]); // potongan dari sesi pengenalan sebelumnya
  const sesiFinalRef = useRef<string[]>([]);
  const sesiInterimRef = useRef<string[]>([]);
  const transkripRef = useRef("");
  const riwayatMulaiRef = useRef<number[]>([]);
  const penungguStopRef = useRef<((t: string) => void) | null>(null);

  const perbarui = useCallback(() => {
    const t = gabungPotongan([
      ...tersimpanRef.current,
      ...sesiFinalRef.current,
      ...sesiInterimRef.current,
    ]);
    transkripRef.current = t;
    setTranskrip(t);
  }, []);

  const selesaikanStop = useCallback(() => {
    const resolve = penungguStopRef.current;
    penungguStopRef.current = null;
    resolve?.(transkripRef.current);
  }, []);

  const mulaiSesi = useCallback(() => {
    const rec = recRef.current;
    if (!rec) return;
    const now = Date.now();
    riwayatMulaiRef.current = [
      ...riwayatMulaiRef.current.filter((t) => now - t < JENDELA_MULAI_ULANG_MS),
      now,
    ];
    if (riwayatMulaiRef.current.length > MAKS_MULAI_ULANG) {
      aktifRef.current = false;
      setGalat("lainnya");
      setStatus("berhenti");
      selesaikanStop();
      return;
    }
    try {
      rec.start();
    } catch {
      // start() dipanggil saat sesi lama belum benar-benar berhenti; coba lagi sebentar.
      setTimeout(() => aktifRef.current && mulaiSesi(), 250);
    }
  }, [selesaikanStop]);

  const start = useCallback(() => {
    const Ctor = getSpeechRecognition();
    if (!Ctor) {
      setGalat("tidak-didukung");
      return false;
    }
    recRef.current?.abort();

    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onresult = (e) => {
      const { final, interim } = pisahkanHasil(e.results);
      sesiFinalRef.current = final;
      sesiInterimRef.current = interim;
      perbarui();
    };
    rec.onerror = (e) => {
      const jenis = klasifikasiGalat(e.error);
      if (!jenis) return;
      aktifRef.current = false;
      setGalat(jenis);
    };
    rec.onend = () => {
      // Simpan semua hasil sesi ini (termasuk interim yang belum sempat final).
      tersimpanRef.current = [
        ...tersimpanRef.current,
        ...sesiFinalRef.current,
        ...sesiInterimRef.current,
      ];
      sesiFinalRef.current = [];
      sesiInterimRef.current = [];
      perbarui();
      if (aktifRef.current) {
        mulaiSesi();
      } else {
        setStatus("berhenti");
        selesaikanStop();
      }
    };

    recRef.current = rec;
    tersimpanRef.current = [];
    sesiFinalRef.current = [];
    sesiInterimRef.current = [];
    riwayatMulaiRef.current = [];
    transkripRef.current = "";
    setTranskrip("");
    setGalat(null);
    aktifRef.current = true;
    setStatus("mendengar");
    mulaiSesi();
    return true;
  }, [lang, mulaiSesi, perbarui, selesaikanStop]);

  /** Hentikan pengenalan dan kembalikan transkrip akhir. */
  const stop = useCallback((): Promise<string> => {
    aktifRef.current = false;
    const rec = recRef.current;
    if (!rec) return Promise.resolve(transkripRef.current);
    return new Promise<string>((resolve) => {
      penungguStopRef.current = resolve;
      try {
        rec.stop();
      } catch {
        selesaikanStop();
      }
      setTimeout(selesaikanStop, BATAS_TUNGGU_STOP_MS);
    });
  }, [selesaikanStop]);

  useEffect(
    () => () => {
      aktifRef.current = false;
      recRef.current?.abort();
    },
    [],
  );

  return { didukung, status, transkrip, galat, start, stop };
}
