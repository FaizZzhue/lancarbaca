"use client";

import { ExternalLink, Loader2, Plus, Search } from "lucide-react";
import { useState } from "react";
import { FormBuku } from "@/components/pojok-baca/form-buku";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SUMBER_BUKU } from "@/constants/buku";
import type { HasilBuku } from "@/types/domain";

/** Cari buku di situs sumber lewat server, lalu tambahkan ke koleksi. */
export function CariBuku({ googleAktif }: { googleAktif: boolean }) {
  const [sumber, setSumber] = useState(googleAktif ? "google_books" : "open_library");
  const [q, setQ] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState("");
  const [hasil, setHasil] = useState<HasilBuku[] | null>(null);

  const cari = async (e: React.FormEvent) => {
    e.preventDefault();
    setMemuat(true);
    setGalat("");
    setHasil(null);
    try {
      const r = await fetch(`/api/buku/cari?${new URLSearchParams({ sumber, q })}`);
      const json = await r.json();
      if (r.ok) setHasil(json.hasil);
      else setGalat(json.galat ?? "Pencarian gagal. Coba lagi.");
    } catch {
      setGalat("Pencarian gagal. Periksa koneksi, lalu coba lagi.");
    } finally {
      setMemuat(false);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={cari} role="search" className="flex flex-wrap gap-2">
        <Select value={sumber} onValueChange={setSumber}>
          <SelectTrigger className="h-11 w-44" aria-label="Situs sumber">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="open_library">Open Library</SelectItem>
            <SelectItem value="google_books" disabled={!googleAktif}>
              Google Books{googleAktif ? "" : " (belum aktif)"}
            </SelectItem>
          </SelectContent>
        </Select>
        <Input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxLength={100}
          aria-label="Kata kunci buku"
          placeholder="Judul atau penulis"
          className="h-11 min-w-48 flex-1 text-base sm:text-sm"
        />
        <Button type="submit" className="h-11" disabled={memuat || q.trim().length < 2}>
          {memuat ? <Loader2 className="animate-spin" /> : <Search />} Cari
        </Button>
      </form>

      <div aria-live="polite">
        {galat && (
          <Alert variant="destructive">
            <AlertDescription>{galat}</AlertDescription>
          </Alert>
        )}
        {hasil?.length === 0 && (
          <p className="text-muted-foreground text-sm">
            Tidak ada buku yang bisa dibaca gratis untuk kata kunci ini.
          </p>
        )}
      </div>

      {hasil && hasil.length > 0 && (
        <ul className="divide-y rounded-xl border">
          {hasil.map((h) => (
            <li key={h.id_sumber} className="flex flex-wrap items-center gap-3 p-3">
              <div className="min-w-0 flex-1 basis-56">
                <p className="font-medium">{h.judul}</p>
                <p className="text-muted-foreground text-sm">
                  {[h.penulis, h.bahasa].filter(Boolean).join(" · ")}
                </p>
              </div>
              <div className="flex gap-2">
                <Button asChild variant="outline" className="h-10">
                  <a href={h.tautan_baca} target="_blank" rel="noopener noreferrer">
                    Periksa <ExternalLink aria-hidden="true" />
                    <span className="sr-only">
                      {h.judul} di {SUMBER_BUKU[h.sumber].label} (tab baru)
                    </span>
                  </a>
                </Button>
                <FormBuku awal={h} judulDialog="Tambah ke koleksi">
                  <Button className="h-10" aria-label={`Tambah ${h.judul}`}>
                    <Plus /> Tambah
                  </Button>
                </FormBuku>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
