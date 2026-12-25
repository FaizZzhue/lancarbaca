"use client";

import { Loader2, Save } from "lucide-react";
import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { ubahProfil } from "@/app/(app)/profil/actions";
import { GalatForm } from "@/components/galat-form";
import { Kolom } from "@/components/kolom";
import { Button } from "@/components/ui/button";
import { kirimTanpaReset } from "@/lib/form";
import type { StatusForm } from "@/types/domain";

interface FormEditProfilProps {
  namaAwal: string;
  sekolahAwal: string | null;
  email: string;
}

/** Formulir untuk mengubah nama guru dan nama sekolah. */
export function FormEditProfil({ namaAwal, sekolahAwal, email }: FormEditProfilProps) {
  const [status, aksi, menunggu] = useActionState<StatusForm, FormData>(ubahProfil, {});
  const [, mulai] = useTransition();
  const [nama, setNama] = useState(namaAwal);
  const [sekolah, setSekolah] = useState(sekolahAwal ?? "");

  useEffect(() => {
    if (status.ok) toast.success(status.info ?? "Profil berhasil diperbarui.");
  }, [status.ok, status.info]);

  return (
    <form onSubmit={kirimTanpaReset(aksi, mulai)} className="space-y-4" noValidate>
      <GalatForm status={status} />
      <Kolom
        label="Email akun"
        name="email_tampil"
        type="email"
        value={email}
        disabled
        petunjuk="Email dipakai untuk masuk dan tidak dapat diubah langsung."
      />
      <Kolom
        label="Nama lengkap / panggilan guru"
        name="nama"
        value={nama}
        onChange={(e) => setNama(e.target.value)}
        galat={status.galatKolom?.nama}
        autoComplete="name"
        required
      />
      <Kolom
        label="Nama sekolah"
        name="sekolah"
        value={sekolah}
        onChange={(e) => setSekolah(e.target.value)}
        galat={status.galatKolom?.sekolah}
        placeholder="mis. SD Negeri 46 Paralayang"
        petunjuk="Ditampilkan pada laporan membaca yang dibagikan ke orang tua."
      />
      <Button type="submit" className="h-11 rounded-full px-6 font-bold" disabled={menunggu}>
        {menunggu ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" aria-hidden="true" />}
        Simpan profil
      </Button>
    </form>
  );
}
