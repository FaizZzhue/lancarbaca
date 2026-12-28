"use client";

import { Camera, Loader2, Save, Trash2 } from "lucide-react";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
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
  avatarAwal: string | null;
}

function ubahUkuranFoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const sisi = 160;
      const canvas = document.createElement("canvas");
      canvas.width = sisi;
      canvas.height = sisi;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Canvas tidak tersedia"));
        return;
      }
      const min = Math.min(img.width, img.height);
      const sx = (img.width - min) / 2;
      const sy = (img.height - min) / 2;
      ctx.drawImage(img, sx, sy, min, min, 0, 0, sisi, sisi);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Gagal membaca gambar"));
    };
    img.src = url;
  });
}

/** Formulir untuk mengubah foto profil, nama guru, dan nama sekolah. */
export function FormEditProfil({ namaAwal, sekolahAwal, email, avatarAwal }: FormEditProfilProps) {
  const [status, aksi, menunggu] = useActionState<StatusForm, FormData>(ubahProfil, {});
  const [, mulai] = useTransition();
  const [nama, setNama] = useState(namaAwal);
  const [sekolah, setSekolah] = useState(sekolahAwal ?? "");
  const [avatar, setAvatar] = useState(avatarAwal ?? "");
  const inputFotoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status.ok) toast.success(status.info ?? "Profil berhasil diperbarui.");
  }, [status.ok, status.info]);

  const pilihFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Pilih berkas gambar (JPG, PNG, atau WebP).");
      return;
    }
    try {
      const dataUrl = await ubahUkuranFoto(file);
      setAvatar(dataUrl);
    } catch {
      toast.error("Gagal memproses foto profil.");
    }
  };

  const inisial = nama.split(/\s+/).filter(Boolean).slice(0, 2).map((k) => k[0]?.toUpperCase()).join("") || "G";

  return (
    <form onSubmit={kirimTanpaReset(aksi, mulai)} className="space-y-4" noValidate>
      <input type="hidden" name="avatar_url" value={avatar} />
      <GalatForm status={status} />

      <div className="flex items-center gap-4">
        <div className="bg-brand relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full text-xl font-extrabold text-white shadow-xs">
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt={`Foto profil ${nama}`} className="size-full object-cover" />
          ) : (
            inisial
          )}
        </div>
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputFotoRef}
              type="file"
              accept="image/*"
              onChange={(e) => void pilihFoto(e)}
              className="hidden"
            />
            <Button type="button" variant="outline" size="sm" className="h-9 rounded-full px-3.5 text-xs font-semibold" onClick={() => inputFotoRef.current?.click()}>
              <Camera className="size-3.5" aria-hidden="true" /> {avatar ? "Ganti foto" : "Unggah foto"}
            </Button>
            {avatar && (
              <Button type="button" variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive h-9 rounded-full px-3 text-xs" onClick={() => setAvatar("")}>
                <Trash2 className="size-3.5" aria-hidden="true" /> Hapus
              </Button>
            )}
          </div>
          <p className="text-muted-foreground text-xs">Foto otomatis dipotong persegi dan dikompresi ringan.</p>
        </div>
      </div>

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
