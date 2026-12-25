"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Mic, Minus, Plus, Square, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SampulCerita } from "@/components/teks/sampul-cerita";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useWakeLock } from "@/hooks/useWakeLock";
import { ilustrasiCerita } from "@/lib/ilustrasi-cerita";
import { align, tokenizeReference } from "@/lib/scoring";
import { klasifikasiGalatMikrofon } from "@/lib/speech";
import { PESAN_GALAT } from "@/constants/scoring";
import type { JenisGalatSuara } from "@/types/scoring";
import { cn } from "@/lib/utils";
import { privasiSudahDisetujui } from "@/lib/privasi-suara";
import { KeteranganLabel } from "./keterangan-label";
import { PrivasiDialog } from "./privasi-dialog";
import { ReadingText } from "./reading-text";

export interface HasilMembaca {
  transkrip: string;
  durasiDetik: number;
}

interface SesiMembacaProps {
  teksId?: string;
  jenjang?: number;
  judul: string;
  isi: string;
  namaSiswa?: string;
  durasiMaks?: number;
  onSelesai: (hasil: HasilMembaca) => void;
  onBatal?: () => void;
}

type Tahap = "siap" | "hitung-mundur" | "membaca" | "memproses";

const DEBOUNCE_SOROTAN_MS = 150;
/** Jeda setelah kata terakhir terbaca sebelum sesi berhenti sendiri (menunggu hasil final). */
const JEDA_SELESAI_OTOMATIS_MS = 1500;

async function mintaIzinMikrofon(): Promise<JenisGalatSuara | null> {
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) return "butuh-https";
  // Bila sudah diizinkan, mikrofon tidak perlu dibuka di sini agar tidak berebut dengan
  // layanan suara. Peramban yang tidak mengenal pemeriksaan ini lanjut ke getUserMedia.
  try {
    const izin = await navigator.permissions.query({ name: "microphone" as PermissionName });
    if (izin.state === "granted") return null;
  } catch {}
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
    return null;
  } catch (e) {
    return klasifikasiGalatMikrofon(e instanceof DOMException ? e.name : "");
  }
}

/**
 * Satu sesi membaca: pemberitahuan privasi → izin mikrofon → hitung mundur 3-2-1 →
 * teks besar dengan sorotan kata langsung → berhenti otomatis setelah `durasiMaks` detik.
 */
export function SesiMembaca({
  teksId,
  jenjang,
  judul,
  isi,
  namaSiswa,
  durasiMaks = 60,
  onSelesai,
  onBatal,
}: SesiMembacaProps) {
  const speech = useSpeechRecognition();
  const { start: mulaiDengar, stop: berhentiDengar } = speech;
  const [tahapDipilih, setTahap] = useState<Tahap>("siap");
  // Mikrofon gagal sebelum ada kata yang terdengar: kembali ke layar siap, bukan menilai nol.
  const gagalMulai = tahapDipilih === "membaca" && speech.galat !== null && speech.transkrip === "";
  const tahap: Tahap = gagalMulai ? "siap" : tahapDipilih;
  const menyambung = speech.status === "menyambung" && speech.transkrip === "";
  const [hitung, setHitung] = useState(3);
  const [detik, setDetik] = useState(0);
  const [galatMulai, setGalatMulai] = useState<JenisGalatSuara | null>(null);
  const [privasiTerbuka, setPrivasiTerbuka] = useState(false);
  const [skalaTeks, setSkalaTeks] = useState<0 | 1 | 2>(1);
  const mulaiRef = useRef(0);
  const selesaiRef = useRef(false);
  const transkripBerubahRef = useRef(0);

  useWakeLock(tahap === "hitung-mundur" || tahap === "membaca");

  const refTokens = useMemo(() => tokenizeReference(isi), [isi]);
  const transkripTunda = useDebouncedValue(speech.transkrip, DEBOUNCE_SOROTAN_MS);
  const alignment = useMemo(() => align(refTokens, transkripTunda), [refTokens, transkripTunda]);
  const posisiAktif = Math.min(alignment.posisiTerakhir + 1, refTokens.length - 1);
  const teksTuntas = refTokens.length > 0 && alignment.posisiTerakhir === refTokens.length - 1;

  // Catat kapan transkrip terakhir berubah: itulah saat kata terakhir diucapkan.
  useEffect(() => {
    transkripBerubahRef.current = performance.now();
  }, [speech.transkrip]);

  const galat = galatMulai ?? speech.galat ?? (speech.didukung ? null : "tidak-didukung");

  const lanjutkanMulai = useCallback(async () => {
    setGalatMulai(null);
    const g = await mintaIzinMikrofon();
    if (g) {
      setGalatMulai(g);
      return;
    }
    setHitung(3);
    setTahap("hitung-mundur");
  }, []);

  const mulai = () => {
    if (privasiSudahDisetujui()) void lanjutkanMulai();
    else setPrivasiTerbuka(true);
  };

  /** Akhiri sesi. `akhirMs` = saat membaca selesai (default: sekarang). */
  const selesai = useCallback(
    async (akhirMs: number = performance.now()) => {
      if (selesaiRef.current) return;
      selesaiRef.current = true;
      const durasiDetik = Math.min(
        durasiMaks,
        Math.max(1, Math.round((akhirMs - mulaiRef.current) / 10) / 100),
      );
      setTahap("memproses");
      const transkrip = await berhentiDengar();
      onSelesai({ transkrip, durasiDetik });
    },
    [durasiMaks, onSelesai, berhentiDengar],
  );

  // Hitung mundur 3-2-1, lalu mulai mendengar.
  useEffect(() => {
    if (tahap !== "hitung-mundur") return;
    if (hitung === 0) {
      selesaiRef.current = false;
      mulaiRef.current = performance.now();
      setDetik(0);
      if (mulaiDengar()) setTahap("membaca");
      else setTahap("siap");
      return;
    }
    const id = setTimeout(() => setHitung((h) => h - 1), 1000);
    return () => clearTimeout(id);
  }, [tahap, hitung, mulaiDengar]);

  // Penghitung waktu; berhenti otomatis di durasi maksimum.
  useEffect(() => {
    if (tahap !== "membaca") return;
    const id = setInterval(() => {
      // Waktu siswa belum berjalan selama mikrofon belum tersambung.
      if (menyambung) mulaiRef.current = performance.now();
      const s = (performance.now() - mulaiRef.current) / 1000;
      setDetik(s);
      if (s >= durasiMaks) void selesai();
    }, 100);
    return () => clearInterval(id);
  }, [tahap, durasiMaks, selesai, menyambung]);

  // Berhenti otomatis bila kata terakhir sudah terbaca. Durasi dihitung sampai kata terakhir,
  // bukan sampai jeda tunggu berakhir. Bila transkrip berubah lagi, penghitung diulang.
  useEffect(() => {
    if (tahap !== "membaca" || !teksTuntas) return;
    const akhir = transkripBerubahRef.current;
    const id = setTimeout(() => void selesai(akhir), JEDA_SELESAI_OTOMATIS_MS);
    return () => clearTimeout(id);
  }, [tahap, teksTuntas, transkripTunda, selesai]);

  const batal = async () => {
    selesaiRef.current = true;
    await berhentiDengar();
    onBatal?.();
  };

  const batalMenyambung = () => {
    setTahap("siap");
    void berhentiDengar();
  };

  const sisa = Math.max(0, Math.ceil(durasiMaks - detik));
  const progres = Math.min(100, (detik / durasiMaks) * 100);

  const ukuranHuruf = (["sedang", "besar", "ekstra"] as const)[skalaTeks];

  if (tahap === "siap") {
    return (
      <Card className="mx-auto w-full max-w-xl overflow-hidden rounded-3xl">
        <CardContent className="space-y-5 p-5 sm:p-6">
          <SampulCerita
            id={teksId}
            judul={judul}
            jenjang={jenjang}
            ukuran="sedang"
            prioritas
            className="rounded-2xl"
          />
          <div className="space-y-1 text-center">
            {namaSiswa && (
              <p className="text-muted-foreground text-sm">
                Pembaca: <span className="text-foreground font-semibold">{namaSiswa}</span>
              </p>
            )}
            <h2 className="font-heading text-2xl font-bold">{judul}</h2>
            <p className="text-muted-foreground text-sm tabular-nums">
              {refTokens.length} kata · {durasiMaks} detik
            </p>
          </div>
          <ol className="bg-secondary/60 text-muted-foreground list-decimal space-y-1.5 rounded-2xl py-3.5 pr-4 pl-8 text-sm">
            <li>Letakkan perangkat dekat siswa, di ruangan yang cukup tenang.</li>
            <li>Setelah hitung mundur, siswa membaca teks dengan suara jelas.</li>
            <li>
              Sesi berhenti otomatis saat teks selesai dibaca atau setelah {durasiMaks} detik. Guru
              juga dapat menekan Selesai.
            </li>
            <li>
              Teks tidak harus selesai dibaca. Yang dinilai hanya kata yang sempat dibaca siswa.
            </li>
          </ol>
          {galat && (
            <Alert variant="destructive">
              <AlertTitle>{PESAN_GALAT[galat].judul}</AlertTitle>
              <AlertDescription>
                <p>{PESAN_GALAT[galat].isi}</p>
                {!galatMulai && speech.kodeGalat && (
                  <p className="text-xs">Kode: {speech.kodeGalat}</p>
                )}
              </AlertDescription>
            </Alert>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {onBatal && (
              <Button variant="outline" className="h-11 rounded-full px-5" onClick={onBatal}>
                Kembali
              </Button>
            )}
            <Button
              className="h-11 rounded-full px-6 text-base font-semibold"
              onClick={mulai}
              disabled={!speech.didukung || galat === "tidak-didukung"}
            >
              <Mic className="size-5" aria-hidden="true" /> Mulai membaca
            </Button>
          </div>
        </CardContent>
        <PrivasiDialog
          open={privasiTerbuka}
          onOpenChange={setPrivasiTerbuka}
          onSetuju={() => void lanjutkanMulai()}
        />
      </Card>
    );
  }

  // Teks baru ditampilkan setelah mikrofon merekam, supaya kata pertama tidak terlewat.
  if (tahap === "membaca" && menyambung) {
    return (
      <div
        data-membaca
        className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center"
        role="status"
      >
        <Loader2 className="text-brand size-12 animate-spin" />
        <p className="text-lg font-semibold">Menyambungkan mikrofon…</p>
        <p className="text-muted-foreground text-sm">Teks muncul begitu mikrofon siap.</p>
        <Button variant="outline" className="h-11 px-5" onClick={batalMenyambung}>
          Batal
        </Button>
      </div>
    );
  }

  if (tahap === "hitung-mundur") {
    return (
      <div
        data-membaca
        className="flex min-h-[60vh] flex-col items-center justify-center gap-4"
        role="status"
      >
        <p className="text-muted-foreground text-lg">Bersiap membaca…</p>
        <AnimatePresence mode="popLayout">
          <motion.span
            key={hitung}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="text-brand font-heading text-[9rem] leading-none font-extrabold"
          >
            {hitung}
          </motion.span>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div data-membaca className="mx-auto w-full max-w-3xl">
      <div className="bg-background/95 supports-[backdrop-filter]:bg-background/80 sticky top-0 z-10 -mx-4 mb-4 border-b px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">
              {namaSiswa ? `${namaSiswa} · ` : ""}
              {judul}
            </p>
            <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
              {tahap === "memproses" || teksTuntas ? (
                <>
                  <Loader2 className="size-3 animate-spin" />
                  {teksTuntas ? "Teks selesai dibaca, menghitung hasil…" : "Menghitung hasil…"}
                </>
              ) : (
                <>
                  <span className="bg-brand inline-block size-2 animate-pulse rounded-full" />
                  Mendengarkan
                </>
              )}
            </p>
          </div>
          <div
            className={cn(
              "font-heading w-16 text-right text-3xl font-extrabold tabular-nums",
              sisa <= 10 && "text-brand",
            )}
            aria-label={`Sisa waktu ${sisa} detik`}
          >
            {sisa}
          </div>
          <Button
            variant="ghost"
            size="icon-lg"
            onClick={batal}
            aria-label="Batalkan sesi"
            disabled={tahap === "memproses"}
          >
            <X />
          </Button>
          <Button
            className="h-11 px-4"
            onClick={() => void selesai()}
            disabled={tahap === "memproses"}
          >
            <Square className="size-4 fill-current" /> Selesai
          </Button>
        </div>
        <div className="bg-secondary mt-3 h-1.5 overflow-hidden rounded-full">
          <div
            className="bg-brand h-full rounded-full transition-[width] duration-100 ease-linear"
            style={{ width: `${progres}%` }}
          />
        </div>
      </div>

      {speech.galat && (
        <Alert variant="destructive" className="mb-4">
          <AlertTitle>{PESAN_GALAT[speech.galat].judul}</AlertTitle>
          <AlertDescription>
            {PESAN_GALAT[speech.galat].isi} Tekan Selesai untuk melihat hasil sejauh ini.
          </AlertDescription>
        </Alert>
      )}

      <div className="bg-card border-border relative overflow-hidden rounded-3xl border shadow-sm">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <Image
            src={ilustrasiCerita({ id: teksId, judul, jenjang }).src}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover opacity-22"
          />
          <div className="bg-card/85 absolute inset-0 backdrop-blur-[2px]" />
        </div>
        <div className="relative p-5 sm:p-8">
          <ReadingText
            words={alignment.words}
            posisiAktif={posisiAktif}
            ukuran={ukuranHuruf}
            className="pb-6"
          />
          <div className="border-border flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            <KeteranganLabel />
            <div className="inline-flex items-center gap-1.5" aria-label="Atur ukuran huruf">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="rounded-full"
                aria-label="Perkecil huruf"
                disabled={skalaTeks === 0}
                onClick={() => setSkalaTeks((s) => (s > 0 ? ((s - 1) as 0 | 1 | 2) : s))}
              >
                <Minus className="size-4" aria-hidden="true" />
              </Button>
              <span className="text-muted-foreground min-w-12 text-center text-xs font-medium">
                {skalaTeks === 0 ? "Sedang" : skalaTeks === 1 ? "Besar" : "Ekstra"}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="rounded-full"
                aria-label="Perbesar huruf"
                disabled={skalaTeks === 2}
                onClick={() => setSkalaTeks((s) => (s < 2 ? ((s + 1) as 0 | 1 | 2) : s))}
              >
                <Plus className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
