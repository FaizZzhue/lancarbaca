"use client";

import { Check, Copy, Link2Off, Loader2, MessageCircle, Share2, TriangleAlert } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { buatTautanOrtu, cabutTautanOrtu } from "@/app/(app)/siswa/actions";
import { GalatForm } from "@/components/galat-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { StatusForm } from "@/types/domain";
import { MASA_BERLAKU, MASA_BERLAKU_BAWAAN } from "@/constants/laporan-ortu";
import { cn } from "@/lib/utils";

export interface StatusTautan {
  aktif: boolean;
  /** Tanggal yang sudah diformat di server. */
  berlakuSampai: string;
  terakhirDibuka: string | null;
}

/** Dialog membuat, membagikan, dan mencabut tautan laporan orang tua (F11). */
export function BagikanOrtu({
  siswaId,
  nama,
  tautan,
  adaSesi,
  diBanner,
}: {
  siswaId: string;
  nama: string;
  tautan: StatusTautan | null;
  adaSesi: boolean;
  diBanner?: boolean;
}) {
  const [buka, setBuka] = useState(false);
  const gayaTombol = diBanner
    ? "h-10 rounded-full border-white/40 bg-white/15 text-white hover:bg-white/25 hover:text-white"
    : "h-11 rounded-full";
  if (!adaSesi) {
    return (
      <div className="space-y-1">
        <Button variant="outline" className={gayaTombol} disabled aria-describedby="alasan-bagikan">
          <Share2 className="size-4" aria-hidden="true" /> Bagikan ke orang tua
        </Button>
        <p
          id="alasan-bagikan"
          className={cn("text-xs", diBanner ? "text-white/80" : "text-muted-foreground")}
        >
          Tersedia setelah sesi pertama disimpan.
        </p>
      </div>
    );
  }
  return (
    <Dialog open={buka} onOpenChange={setBuka}>
      <DialogTrigger asChild>
        <Button variant="outline" className={gayaTombol}>
          <Share2 className="size-4" aria-hidden="true" /> Bagikan ke orang tua
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Laporan untuk orang tua {nama}</DialogTitle>
          <DialogDescription>
            Orang tua membuka laporan lewat tautan, tanpa membuat akun.
          </DialogDescription>
        </DialogHeader>
        {buka && <Isi siswaId={siswaId} tautan={tautan} />}
      </DialogContent>
    </Dialog>
  );
}

function Isi({ siswaId, tautan }: { siswaId: string; tautan: StatusTautan | null }) {
  const [hari, setHari] = useState<number>(MASA_BERLAKU_BAWAAN);
  const [url, setUrl] = useState<string | null>(null);
  const [galat, setGalat] = useState<StatusForm>({});
  const [disalin, setDisalin] = useState(false);
  const [proses, setProses] = useState<"buat" | "cabut" | null>(null);
  const [menunggu, mulai] = useTransition();

  const jalankan = (apa: "buat" | "cabut", fn: () => Promise<string | undefined>) => {
    setProses(apa);
    setGalat({});
    mulai(async () => {
      try {
        setGalat({ galat: await fn() });
      } catch {
        setGalat({ galat: "Tidak dapat terhubung. Periksa koneksi, lalu coba lagi." });
      }
    });
  };

  const buat = () =>
    jalankan("buat", async () => {
      const h = await buatTautanOrtu(siswaId, hari);
      if (h.url) {
        setUrl(h.url);
        setDisalin(false);
      }
      return h.galat;
    });

  const cabut = () =>
    jalankan("cabut", async () => {
      const h = await cabutTautanOrtu(siswaId);
      if (!h.galat) {
        setUrl(null);
        toast.success("Tautan dicabut. Laporan tidak bisa dibuka lagi.");
      }
      return h.galat;
    });

  const salin = async () => {
    try {
      await navigator.clipboard.writeText(url!);
      setDisalin(true);
      toast.success("Tautan disalin.");
    } catch {
      setGalat({ galat: "Tautan tidak bisa disalin otomatis. Pilih teksnya, lalu salin manual." });
    }
  };

  const pesan = `Bapak/Ibu, ini laporan kelancaran membaca putra/putri Bapak/Ibu: ${url}`;

  return (
    <div className="space-y-5">
      <GalatForm status={galat} />

      {tautan && (
        <div className="bg-secondary/60 flex items-center justify-between gap-3 rounded-lg p-3">
          <div className="min-w-0 text-sm">
            <p className="font-medium">
              {tautan.aktif
                ? `Tautan aktif sampai ${tautan.berlakuSampai}`
                : `Tautan berakhir ${tautan.berlakuSampai}`}
            </p>
            <p className="text-muted-foreground">
              {tautan.terakhirDibuka
                ? `Terakhir dibuka ${tautan.terakhirDibuka}`
                : "Belum pernah dibuka"}
            </p>
          </div>
          {tautan.aktif && (
            <Button variant="outline" size="sm" onClick={cabut} disabled={menunggu}>
              {menunggu && proses === "cabut" ? <Loader2 className="animate-spin" /> : <Link2Off />}
              Cabut
            </Button>
          )}
        </div>
      )}

      {url ? (
        <div className="space-y-3">
          <Input
            readOnly
            value={url}
            aria-label="Tautan laporan"
            onFocus={(e) => e.currentTarget.select()}
          />
          <div className="grid gap-2 sm:grid-cols-2">
            <Button onClick={salin} className="h-11">
              {disalin ? <Check /> : <Copy />} {disalin ? "Tersalin" : "Salin tautan"}
            </Button>
            <Button asChild variant="outline" className="h-11">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(pesan)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle /> Kirim lewat WhatsApp
              </a>
            </Button>
          </div>
          <p className="text-muted-foreground text-sm">
            Salin sekarang. Setelah jendela ini ditutup, tautan tidak ditampilkan lagi.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Masa berlaku</legend>
            <div className="grid grid-cols-3 gap-2">
              {MASA_BERLAKU.map((h) => (
                <label
                  key={h}
                  className={cn(
                    "has-focus-visible:ring-ring/50 flex h-11 cursor-pointer items-center justify-center rounded-md border text-sm font-medium has-focus-visible:ring-3",
                    hari === h && "border-brand bg-accent",
                  )}
                >
                  <input
                    type="radio"
                    name="masa_berlaku"
                    value={h}
                    checked={hari === h}
                    onChange={() => setHari(h)}
                    className="sr-only"
                  />
                  {h} hari
                </label>
              ))}
            </div>
          </fieldset>
          <Button onClick={buat} disabled={menunggu} className="h-11 w-full">
            {menunggu && proses === "buat" && <Loader2 className="animate-spin" />}
            {tautan ? "Buat tautan baru" : "Buat tautan"}
          </Button>
          {tautan?.aktif && (
            <p className="text-muted-foreground text-sm">
              Tautan lama langsung tidak berlaku setelah yang baru dibuat.
            </p>
          )}
        </div>
      )}

      <p className="flex gap-2 text-sm">
        <TriangleAlert className="text-brand mt-0.5 size-4 shrink-0" aria-hidden="true" />
        Siapa pun yang memegang tautan ini dapat melihat laporan. Kirim hanya ke orang tua atau wali
        siswa.
      </p>
    </div>
  );
}
