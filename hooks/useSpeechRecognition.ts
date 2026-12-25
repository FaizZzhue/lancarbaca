"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { bolehDicobaLagi, gabungPotongan, getSpeechRecognition, klasifikasiGalat, pisahkanHasil } from "@/lib/speech";
import type { JenisGalatSuara, SpeechRecognitionLike } from "@/types/scoring";

export type StatusPengenalan = "diam" | "menyambung" | "mendengar" | "berhenti";

/** Batas mulai ulang beruntun dalam jendela waktu singkat, untuk mencegah putaran tanpa akhir. */
const MAKS_MULAI_ULANG = 8;
const JENDELA_MULAI_ULANG_MS = 4000;
/**
 * Jeda sebelum mencoba lagi bila layanan suara menolak atau jaringan putus. Chrome Android memakai
 * galat `not-allowed` juga saat layanan suara kebanyakan permintaan, jadi jedanya makin panjang.
 */
const JEDA_COBA_LAGI_MS = [400, 800, 1500, 2500, 4000, 5000];
/** Bila peramban tidak mengirim `audiostart`, mikrofon dianggap siap sekian lama setelah `start`. */
const BATAS_TUNGGU_SIAP_MS = 2000;
/** Waktu tunggu hasil final setelah stop() sebelum menyerah. */
const BATAS_TUNGGU_STOP_MS = 1500;

const berlanggananKosong = () => () => {};

/**
 * Pengenalan suara berkelanjutan dengan Web Speech API.
 *
 * - `continuous` + `interimResults`, bahasa `id-ID`.
 * - Chrome menghentikan sesi setelah hening; selama masih aktif, pengenalan dimulai ulang
 *   otomatis di `onend` dan transkrip sebelumnya tetap disimpan.
 * - Status `menyambung` sampai mikrofon benar-benar merekam (`audiostart`), agar kata pertama
 *   tidak hilang. Bila layanan suara menolak, pengenalan dicoba lagi sebelum menyerah.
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
  /** Kode asli dari peramban, ditampilkan agar kendala di perangkat guru bisa ditelusuri. */
  const [kodeGalat, setKodeGalat] = useState<string | null>(null);

  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const aktifRef = useRef(false);
  const tersimpanRef = useRef<string[]>([]); // potongan dari sesi pengenalan sebelumnya
  const sesiFinalRef = useRef<string[]>([]);
  const sesiInterimRef = useRef<string[]>([]);
  const transkripRef = useRef("");
  const riwayatMulaiRef = useRef<number[]>([]);
  const penolakanRef = useRef(0);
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
    const lama = recRef.current;
    recRef.current = null; // peristiwa susulan dari sesi lama diabaikan
    lama?.abort();

    const rec = new Ctor();
    let tolakan = false;
    let penungguSiap: ReturnType<typeof setTimeout> | undefined;
    const siap = () => {
      clearTimeout(penungguSiap);
      if (recRef.current === rec && aktifRef.current) setStatus("mendengar");
    };
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    // `start` bisa datang sebelum mikrofon merekam; `audiostart` tanda yang sebenarnya.
    rec.onstart = () => {
      clearTimeout(penungguSiap);
      penungguSiap = setTimeout(siap, BATAS_TUNGGU_SIAP_MS);
    };
    rec.onaudiostart = siap;
    rec.onresult = (e) => {
      if (recRef.current !== rec) return;
      penolakanRef.current = 0;
      siap();
      const { final, interim } = pisahkanHasil(e.results);
      sesiFinalRef.current = final;
      sesiInterimRef.current = interim;
      perbarui();
    };
    rec.onerror = (e) => {
      clearTimeout(penungguSiap);
      if (recRef.current !== rec) return;
      const jenis = klasifikasiGalat(e.error);
      if (!jenis) return;
      if (
        aktifRef.current &&
        bolehDicobaLagi(jenis) &&
        penolakanRef.current < JEDA_COBA_LAGI_MS.length
      ) {
        tolakan = true; // dicoba lagi di onend
        setStatus("menyambung");
        return;
      }
      aktifRef.current = false;
      setKodeGalat(e.error);
      // Izin situs sudah diperiksa sebelum sesi dimulai, jadi yang menolak layanan suaranya.
      setGalat(jenis === "izin-ditolak" ? "layanan-menolak" : jenis);
    };
    rec.onend = () => {
      clearTimeout(penungguSiap);
      if (recRef.current !== rec) return;
      // Simpan semua hasil sesi ini (termasuk interim yang belum sempat final).
      tersimpanRef.current = [
        ...tersimpanRef.current,
        ...sesiFinalRef.current,
        ...sesiInterimRef.current,
      ];
      sesiFinalRef.current = [];
      sesiInterimRef.current = [];
      perbarui();
      if (aktifRef.current && tolakan) {
        tolakan = false;
        const jeda = JEDA_COBA_LAGI_MS[penolakanRef.current++];
        setTimeout(() => recRef.current === rec && aktifRef.current && mulaiSesi(), jeda);
      } else if (aktifRef.current) {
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
    penolakanRef.current = 0;
    transkripRef.current = "";
    setTranskrip("");
    setGalat(null);
    setKodeGalat(null);
    aktifRef.current = true;
    setStatus("menyambung");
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

  return { didukung, status, transkrip, galat, kodeGalat, start, stop };
}
