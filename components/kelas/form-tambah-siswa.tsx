"use client";

import { Loader2, UserPlus } from "lucide-react";
import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { tambahSiswa } from "@/app/(app)/kelas/actions";
import { GalatForm } from "@/components/galat-form";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { StatusForm } from "@/types/domain";

interface FormTambahSiswaProps {
  kelasId: string;
  kosong: boolean;
}

/** Tambah satu atau beberapa siswa: satu nama per baris, nomor absen opsional di depan. */
export function FormTambahSiswa({ kelasId, kosong }: FormTambahSiswaProps) {
  const [status, aksi, menunggu] = useActionState<StatusForm, FormData>(tambahSiswa, {});
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (status.ok) {
      toast.success(status.info ?? "Siswa ditambahkan.");
      form.current?.reset();
    }
  }, [status.ok, status.info]);

  return (
    <form ref={form} action={aksi} className="space-y-3" noValidate>
      <input type="hidden" name="kelas_id" value={kelasId} />
      <GalatForm status={status} />
      <div className="space-y-1.5">
        <Label htmlFor="daftar-siswa">Nama panggilan siswa</Label>
        <Textarea
          id="daftar-siswa"
          name="daftar"
          rows={kosong ? 6 : 3}
          placeholder={"Contoh:\n1. Dodi\n2. Ani\nBudi"}
          defaultValue={status.ok ? "" : status.nilai?.daftar}
          aria-invalid={status.galatKolom?.daftar ? true : undefined}
          aria-describedby="daftar-siswa-ket"
          className="font-reading text-base"
        />
        <p id="daftar-siswa-ket" className={status.galatKolom?.daftar ? "text-destructive text-sm" : "text-muted-foreground text-xs"}>
          {status.galatKolom?.daftar ??
            "Satu siswa per baris. Nomor absen di depan nama boleh diisi; bila tidak, diberi nomor berikutnya. Bisa ditempel dari Excel."}
        </p>
      </div>
      <Button type="submit" className="h-11" disabled={menunggu}>
        {menunggu ? <Loader2 className="animate-spin" /> : <UserPlus />} Tambah siswa
      </Button>
    </form>
  );
}
