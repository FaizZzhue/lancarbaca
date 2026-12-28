"use client";

import { Loader2, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { HasilRingkas } from "@/components/sesi/hasil-ringkas";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { nilaiSesi } from "@/lib/scoring";
import type { Koreksi, LabelKoreksi } from "@/types/scoring";
import { bacaDraft, hapusDraft } from "@/lib/sesi-draft";
import type { SesiDraft } from "@/types/scoring";

const tanpaLangganan = () => () => {};

/**
 * Hasil sesi yang belum disimpan. Guru memeriksa dan mengoreksi label kata, lalu menyimpan.
 * Skor di sini hanya pratinjau; server menghitung ulang saat Simpan.
 */
export function HasilDraftClient() {
  const router = useRouter();
  const draftJson = useSyncExternalStore(
    tanpaLangganan,
    () => JSON.stringify(bacaDraft()),
    () => "null",
  );
  const draft = useMemo(() => JSON.parse(draftJson) as SesiDraft | null, [draftJson]);
  const [koreksi, setKoreksi] = useState<Koreksi[]>([]);
  const [menyimpan, setMenyimpan] = useState(false);

  const dinilai = useMemo(
    () => (draft ? nilaiSesi(draft.isiTeks, draft.transkrip, draft.durasiDetik, koreksi) : null),
    [draft, koreksi],
  );

  if (!draft || !dinilai) {
    return (
      <div className="space-y-4 py-12 text-center">
        <p className="text-muted-foreground">Tidak ada hasil sesi yang menunggu disimpan.</p>
        <Button asChild className="h-11">
          <Link href="/sesi/baru">Mulai asesmen</Link>
        </Button>
      </div>
    );
  }

  const ubahLabel = (urutan: number, label: LabelKoreksi) =>
    setKoreksi((k) => [...k.filter((x) => x.urutan !== urutan), { urutan, label }]);
  const jumlahKoreksi = dinilai.alignment.words.filter((w) => w.dikoreksiGuru).length;
  const ulangi = `/sesi/baru?kelas=${draft.kelasId}&siswa=${draft.siswaId}&teks=${draft.teksId}`;

  const simpan = async () => {
    setMenyimpan(true);
    try {
      const res = await fetch("/api/sesi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siswaId: draft.siswaId,
          teksId: draft.teksId,
          transkrip: draft.transkrip,
          durasiDetik: draft.durasiDetik,
          koreksi,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { id?: string; galat?: string };
      if (!res.ok || !data.id) {
        if (res.status === 401) {
          toast.error(data.galat ?? "Sesi masuk berakhir.", {
            description: "Hasil masih tersimpan di browser ini. Masuk lagi, lalu simpan.",
          });
          router.push("/masuk?lanjut=/sesi/hasil");
          return;
        }
        throw new Error(data.galat ?? "Gagal menyimpan hasil. Coba lagi.");
      }
      hapusDraft();
      toast.success(`Hasil ${draft.namaSiswa} tersimpan.`, { duration: 2000 });
      // Segarkan Router Cache agar halaman asesmen dan dashboard langsung membaca sesi terbaru.
      router.refresh();
      // Layar perayaan siswa; langsung diteruskan ke hasil bila dimatikan di pengaturan kelas.
      router.replace(`/sesi/${data.id}/perayaan`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal menyimpan hasil. Coba lagi.");
      setMenyimpan(false);
    }
  };

  const buang = () => {
    hapusDraft();
    router.replace(ulangi);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-muted-foreground text-sm">Hasil membaca · belum disimpan</p>
        <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">
          {draft.namaSiswa} · {draft.judulTeks}
        </h1>
      </header>

      <HasilRingkas
        alignment={dinilai.alignment}
        skor={dinilai.skor}
        targetKcpm={draft.targetKcpm}
        onLabelChange={ubahLabel}
      />

      <div className="bg-background/95 sticky bottom-0 z-30 -mx-4 flex flex-wrap items-center gap-2 border-t px-4 py-3 backdrop-blur sm:justify-end">
        {jumlahKoreksi > 0 && (
          <p className="text-muted-foreground w-full text-sm sm:mr-auto sm:w-auto">
            {jumlahKoreksi} kata dikoreksi guru.{" "}
            <button
              type="button"
              onClick={() => setKoreksi([])}
              className="text-foreground font-medium underline underline-offset-2"
            >
              Kembalikan
            </button>
          </p>
        )}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" className="h-11 flex-1 sm:flex-none" disabled={menyimpan}>
              <RotateCcw /> Ulangi sesi
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Buang hasil ini?</AlertDialogTitle>
              <AlertDialogDescription>
                Hasil membaca {draft.namaSiswa} belum disimpan dan akan hilang. Anda akan kembali ke
                halaman sesi untuk mengulang.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction onClick={buang}>Buang dan ulangi</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button className="h-11 flex-1 px-6 sm:flex-none" onClick={simpan} disabled={menyimpan}>
          {menyimpan && <Loader2 className="animate-spin" />} Simpan hasil
        </Button>
      </div>
    </div>
  );
}
