"use client";

import { Bookmark, ExternalLink } from "lucide-react";
import { SampulBuku } from "@/components/pojok-baca/sampul-buku";
import { Magnet } from "@/components/reactbits/magnet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { labelJenjang, tautanLisensi } from "@/lib/buku";
import { SUMBER_BUKU } from "@/constants/buku";
import type { Buku } from "@/types/domain";
import { cn } from "@/lib/utils";

interface DialogBukuProps {
  buku: Buku | null;
  tersimpan: boolean;
  onToggleSimpan: (id: string) => void;
  onTutup: () => void;
}

export function DialogBuku({ buku, tersimpan, onToggleSimpan, onTutup }: DialogBukuProps) {
  const urlLisensi = buku?.lisensi ? tautanLisensi(buku.lisensi) : null;

  return (
    <Dialog open={buku !== null} onOpenChange={(open) => !open && onTutup()}>
      <DialogContent className="max-w-lg overflow-hidden rounded-3xl p-0">
        {buku && (
          <div className="space-y-5 p-6">
            <SampulBuku judul={buku.judul} url={buku.sampul_url} className="aspect-[16/10]" />

            <DialogHeader className="space-y-2 text-left">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge className="bg-brand-soft text-brand-ink hover:bg-brand-soft">{labelJenjang(buku.jenjang_min, buku.jenjang_maks)}</Badge>
                <Badge variant="secondary">{buku.bahasa}</Badge>
                <Badge variant="outline">{SUMBER_BUKU[buku.sumber].label}</Badge>
              </div>
              <DialogTitle className="font-heading text-ink text-2xl font-bold tracking-[-0.02em]">{buku.judul}</DialogTitle>
              <DialogDescription className="text-muted-foreground text-sm">
                {buku.penulis ? `Ditulis oleh ${buku.penulis}` : "Buku cerita pilihan Pojok Baca"}
              </DialogDescription>
            </DialogHeader>

            {buku.deskripsi_singkat && (
              <p className="font-reading text-ink/90 bg-secondary/50 rounded-2xl p-4 text-sm leading-relaxed">{buku.deskripsi_singkat}</p>
            )}

            {buku.lisensi && (
              <p className="text-muted-foreground text-xs">
                Lisensi:{" "}
                {urlLisensi ? <a href={urlLisensi} target="_blank" rel="noopener noreferrer" className="text-brand-ink font-medium underline">{buku.lisensi}</a> : buku.lisensi}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Magnet className="min-w-0 flex-1">
                <Button asChild className="h-12 w-full rounded-full text-base font-bold">
                  <a href={buku.tautan_baca} target="_blank" rel="noopener noreferrer">
                    Baca di {SUMBER_BUKU[buku.sumber].label}
                    <ExternalLink className="size-4" aria-hidden="true" />
                  </a>
                </Button>
              </Magnet>
              <Button
                type="button"
                variant="outline"
                onClick={() => onToggleSimpan(buku.id)}
                aria-pressed={tersimpan}
                aria-label={tersimpan ? "Hapus dari daftar simpan" : "Simpan ke daftar favorit"}
                className={cn("h-12 rounded-full px-4", tersimpan && "border-warm bg-warm-soft text-warm-ink")}
              >
                <Bookmark className={cn("size-4", tersimpan && "fill-current")} aria-hidden="true" />
                {tersimpan ? "Tersimpan" : "Simpan"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
