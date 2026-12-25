"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Bookmark, BookOpen, Dices, ExternalLink, Library, Search, Settings2, Star, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MaskotBuku } from "@/components/gamifikasi/maskot-buku";
import { DialogBuku } from "@/components/pojok-baca/dialog-buku";
import { KartuBuku } from "@/components/pojok-baca/kartu-buku";
import { SampulBuku } from "@/components/pojok-baca/sampul-buku";
import { BlurText } from "@/components/reactbits/blur-text";
import { CardStack } from "@/components/reactbits/card-stack";
import { CountUp } from "@/components/reactbits/count-up";
import { Magnet } from "@/components/reactbits/magnet";
import { TiltedCard } from "@/components/reactbits/tilted-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { labelJenjang } from "@/lib/buku";
import { SUMBER_BUKU } from "@/constants/buku";
import type { Buku } from "@/types/domain";
import { JENJANG } from "@/constants/kelas";
import { KELOMPOK_JENJANG } from "@/constants/pojok-baca";
import { bacaBukuSimpan, hitungBukuKelompok, kelompokDariJenjang, saringKoleksiTampil, tulisBukuSimpan } from "@/lib/pojok-baca-ui";
import type { KelompokJenjang } from "@/types/landing";
import { cn } from "@/lib/utils";

interface KatalogPojokBacaProps {
  semua: readonly Buku[];
  admin: boolean;
  jenjangAwal: number | null;
  cariAwal: string;
}

export function KatalogPojokBaca({ semua, admin, jenjangAwal, cariAwal }: KatalogPojokBacaProps) {
  const [kelompok, setKelompok] = useState<KelompokJenjang["id"]>(() => kelompokDariJenjang(jenjangAwal));
  const [jenjangSpesifik, setJenjangSpesifik] = useState<number | null>(jenjangAwal);
  const [cari, setCari] = useState(cariAwal);
  const [hanyaSimpan, setHanyaSimpan] = useState(false);
  const [simpanIds, setSimpanIds] = useState<string[]>([]);
  const [pratinjau, setPratinjau] = useState<Buku | null>(null);

  const bukuSorotan = useMemo(() => {
    const bersampul = semua.filter((b) => b.sampul_url);
    return (bersampul.length >= 2 ? bersampul : semua).slice(0, 5);
  }, [semua]);
  const [urutanDeck, setUrutanDeck] = useState<string[]>(() => bukuSorotan.map((b) => b.id));

  useEffect(() => setSimpanIds(bacaBukuSimpan()), []);

  const toggleSimpan = (id: string) => {
    setSimpanIds((prev) => {
      const baru = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      tulisBukuSimpan(baru);
      return baru;
    });
  };

  const bukuTampil = useMemo(
    () => saringKoleksiTampil(semua, { kelompok, jenjangSpesifik, cari, hanyaSimpan, simpanIds }),
    [semua, kelompok, jenjangSpesifik, cari, hanyaSimpan, simpanIds],
  );

  const sorotanAktif = bukuSorotan.find((b) => b.id === urutanDeck[0]) ?? bukuSorotan[0] ?? null;
  const geserDeck = () => setUrutanDeck((prev) => (prev.length > 1 ? [...prev.slice(1), prev[0]] : prev));
  const bukaAcak = () => {
    const sumber = bukuTampil.length > 0 ? bukuTampil : semua;
    if (sumber.length > 0) setPratinjau(sumber[Math.floor(Math.random() * sumber.length)]);
  };

  const deckItems = bukuSorotan.map((b) => ({
    id: b.id,
    konten: (
      <div className="bg-card h-full w-full overflow-hidden rounded-2xl border-2 border-white/80 p-1.5 shadow-lg shadow-black/20">
        <SampulBuku judul={b.judul} url={b.sampul_url} className="h-full w-full rounded-xl" />
      </div>
    ),
  }));

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:py-8">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3.5">
            <MaskotBuku className="size-12 shrink-0 border-2 border-white shadow-xs" />
            <div>
              <h1 className="font-heading text-ink text-2xl font-bold tracking-[-0.025em] sm:text-3xl">
                <BlurText text="Pojok Baca" />
              </h1>
              <p className="text-muted-foreground text-sm">Mau membaca cerita seru apa hari ini?</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-0 flex-1 sm:w-60 sm:flex-none">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2" aria-hidden="true" />
              <Input type="search" value={cari} onChange={(e) => setCari(e.target.value)} maxLength={100} aria-label="Cari judul buku atau penulis" placeholder="Cari cerita atau penulis…" className="bg-card h-10 rounded-full pr-9 pl-10 text-sm" />
              {cari && (
                <button type="button" onClick={() => setCari("")} aria-label="Hapus pencarian" className="text-muted-foreground hover:text-ink absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer">
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setHanyaSimpan((v) => !v)}
              aria-pressed={hanyaSimpan}
              className={cn(
                "focus-visible:ring-ring inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition-colors outline-none focus-visible:ring-2",
                hanyaSimpan ? "border-warm bg-warm text-white" : "bg-card border-border text-ink hover:border-warm/50",
              )}
            >
              <Bookmark className={cn("size-4", hanyaSimpan && "fill-current")} aria-hidden="true" />
              <span>Disimpan</span>
              {simpanIds.length > 0 && <span className="tabular-nums opacity-85">({simpanIds.length})</span>}
            </button>

            <Magnet strength={0.18}>
              <Button type="button" variant="outline" onClick={bukaAcak} disabled={semua.length === 0} className="bg-card h-10 rounded-full px-3.5 text-sm font-semibold">
                <Dices className="text-warm size-4" aria-hidden="true" /> Acak
              </Button>
            </Magnet>

            {admin && (
              <Button asChild variant="ghost" className="h-10 rounded-full px-3 text-sm font-semibold">
                <Link href="/pojok-baca/kelola"><Settings2 className="size-4" aria-hidden="true" /> Kelola</Link>
              </Button>
            )}
          </div>
        </header>

        <div className="grid items-start gap-6 md:grid-cols-[19rem_1fr] lg:grid-cols-[21rem_1fr]">
          <aside className="space-y-4">
            {sorotanAktif && deckItems.length > 0 && (
              <div className="bg-hero-banner rounded-3xl p-5 text-white shadow-sm">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white/80">Rekomendasi pilihan</span>
                  <button type="button" onClick={geserDeck} className="cursor-pointer rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-white/25">
                    Geser →
                  </button>
                </div>

                <div className="px-2 pb-4">
                  <CardStack items={deckItems} urutan={urutanDeck} onGeserBerikut={geserDeck} height={196} />
                </div>

                <AnimatePresence mode="wait">
                  <motion.div key={sorotanAktif.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }} className="space-y-3 pt-1">
                    <div>
                      <p className="text-bintang text-xs font-semibold">{labelJenjang(sorotanAktif.jenjang_min, sorotanAktif.jenjang_maks)} · {SUMBER_BUKU[sorotanAktif.sumber].label}</p>
                      <h2 className="font-heading mt-0.5 text-xl leading-snug font-bold tracking-[-0.02em]">{sorotanAktif.judul}</h2>
                      {sorotanAktif.penulis && <p className="text-xs text-white/75">{sorotanAktif.penulis}</p>}
                    </div>
                    {sorotanAktif.deskripsi_singkat && <p className="line-clamp-3 text-xs leading-relaxed text-white/85">{sorotanAktif.deskripsi_singkat}</p>}
                    <div className="flex gap-2 pt-1">
                      <Magnet className="min-w-0 flex-1">
                        <Button asChild className="bg-card text-ink hover:bg-card/90 h-10 w-full rounded-full text-sm font-bold">
                          <a href={sorotanAktif.tautan_baca} target="_blank" rel="noopener noreferrer">
                            Baca sekarang <ExternalLink className="size-3.5" aria-hidden="true" />
                          </a>
                        </Button>
                      </Magnet>
                      <Button type="button" variant="ghost" onClick={() => setPratinjau(sorotanAktif)} className="h-10 rounded-full bg-white/15 px-3.5 text-xs font-semibold text-white hover:bg-white/25 hover:text-white">
                        Intip
                      </Button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-card border-border flex items-center gap-3 rounded-2xl border p-4 shadow-xs">
                <span className="bg-warm-soft text-warm-ink flex size-10 shrink-0 items-center justify-center rounded-xl"><BookOpen className="size-5" aria-hidden="true" /></span>
                <div className="min-w-0">
                  <p className="text-muted-foreground text-[11px] font-medium">Total Cerita</p>
                  <p className="font-heading text-ink text-xl font-bold tabular-nums"><CountUp to={semua.length} /></p>
                </div>
              </div>
              <div className="bg-card border-border flex items-center gap-3 rounded-2xl border p-4 shadow-xs">
                <span className="bg-brand-soft text-brand-ink flex size-10 shrink-0 items-center justify-center rounded-xl"><Star className="fill-bintang text-bintang-tepi size-5" aria-hidden="true" /></span>
                <div className="min-w-0">
                  <p className="text-muted-foreground text-[11px] font-medium">Disimpan</p>
                  <p className="font-heading text-ink text-xl font-bold tabular-nums">{simpanIds.length}</p>
                </div>
              </div>
            </div>
          </aside>

          <div className="min-w-0 space-y-7">
            <section aria-labelledby="judul-jenjang" className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 id="judul-jenjang" className="font-heading text-ink text-lg font-bold tracking-[-0.02em]">Jelajahi jenjang</h2>
                <div className="flex gap-1 overflow-x-auto">
                  {JENJANG.map((j) => {
                    const aktif = jenjangSpesifik === j;
                    return (
                      <button
                        key={j}
                        type="button"
                        onClick={() => { setJenjangSpesifik(aktif ? null : j); setKelompok("semua"); }}
                        aria-pressed={aktif}
                        className={cn("focus-visible:ring-ring h-7 cursor-pointer rounded-full px-2.5 text-xs font-semibold transition-colors outline-none focus-visible:ring-2", aktif ? "bg-brand text-white" : "bg-secondary text-muted-foreground hover:text-ink")}
                      >
                        Kls {j}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {KELOMPOK_JENJANG.map((item) => {
                  const aktif = !jenjangSpesifik && kelompok === item.id;
                  return (
                    <TiltedCard key={item.id} maxTilt={6} scaleOnHover={1.02}>
                      <button
                        type="button"
                        onClick={() => { setJenjangSpesifik(null); setKelompok(item.id); }}
                        aria-pressed={aktif}
                        className={cn("bg-card focus-visible:ring-ring flex h-full w-full cursor-pointer flex-col gap-2.5 rounded-2xl border p-2.5 text-left transition-colors outline-none focus-visible:ring-2", aktif ? "border-brand ring-brand/25 shadow-sm ring-2" : "border-border hover:border-brand/40 shadow-xs")}
                      >
                        <div className="overflow-hidden rounded-xl">
                          <Image src={item.gambar} alt="" width={320} height={180} className="aspect-[16/10] w-full object-cover" />
                        </div>
                        <div className="space-y-0.5 px-0.5">
                          <p className="font-heading text-ink text-sm font-bold">{item.judul}</p>
                          <p className="text-muted-foreground line-clamp-1 text-[11px]">{item.subjudul}</p>
                          <span className={cn("mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums", item.latar, item.teks)}>
                            {hitungBukuKelompok(semua, item)} buku
                          </span>
                        </div>
                      </button>
                    </TiltedCard>
                  );
                })}
              </div>
            </section>

            <section aria-labelledby="judul-koleksi" className="space-y-3.5">
              <div className="flex items-baseline justify-between gap-2">
                <h2 id="judul-koleksi" className="font-heading text-ink text-lg font-bold tracking-[-0.02em]">
                  {hanyaSimpan ? "Cerita yang kamu simpan" : jenjangSpesifik ? `Pilihan untuk Kelas ${jenjangSpesifik}` : "Koleksi untukmu"}
                </h2>
                <p className="text-muted-foreground text-xs font-medium tabular-nums">{bukuTampil.length} buku</p>
              </div>

              {bukuTampil.length === 0 ? (
                <div className="bg-card border-border flex flex-col items-center gap-3 rounded-3xl border border-dashed py-12 text-center">
                  <Library className="text-brand size-8" aria-hidden="true" />
                  <div className="space-y-1">
                    <h3 className="font-heading text-ink text-base font-bold">
                      {semua.length === 0 ? "Belum ada buku" : hanyaSimpan ? "Belum ada cerita disimpan" : "Cerita tidak ditemukan"}
                    </h3>
                    <p className="text-muted-foreground max-w-sm text-xs">
                      {semua.length === 0 ? "Koleksi buku diisi oleh admin LancarBaca." : hanyaSimpan ? "Ketuk ikon pita pada sampul buku untuk menyimpannya di sini." : "Coba kata kunci lain atau pilih semua jenjang."}
                    </p>
                  </div>
                  {semua.length > 0 && (
                    <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={() => { setKelompok("semua"); setJenjangSpesifik(null); setCari(""); setHanyaSimpan(false); }}>
                      Tampilkan semua
                    </Button>
                  )}
                </div>
              ) : (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {bukuTampil.map((b, i) => (
                    <KartuBuku key={b.id} buku={b} indeks={i} tersimpan={simpanIds.includes(b.id)} onToggleSimpan={toggleSimpan} onPratinjau={setPratinjau} />
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>

        <DialogBuku buku={pratinjau} tersimpan={pratinjau ? simpanIds.includes(pratinjau.id) : false} onToggleSimpan={toggleSimpan} onTutup={() => setPratinjau(null)} />
      </main>
    </MotionConfig>
  );
}
