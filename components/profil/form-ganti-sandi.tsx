"use client";

import { Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { gantiSandi } from "@/app/(app)/profil/actions";
import { GalatForm } from "@/components/galat-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { StatusForm } from "@/types/domain";

/** Formulir penggantian kata sandi akun guru melalui Supabase Auth. */
export function FormGantiSandi() {
  const [status, aksi, menunggu] = useActionState<StatusForm, FormData>(gantiSandi, {});
  const [lihat, setLihat] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (status.ok) {
      toast.success(status.info ?? "Kata sandi berhasil diperbarui.");
      formRef.current?.reset();
    }
  }, [status.ok, status.info]);

  return (
    <form ref={formRef} action={aksi} className="space-y-4" noValidate>
      <GalatForm status={status} />

      <div className="space-y-1.5">
        <Label htmlFor="sandi-baru">Kata sandi baru</Label>
        <div className="relative">
          <Input
            id="sandi-baru"
            name="sandi_baru"
            type={lihat ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Minimal 8 karakter"
            aria-invalid={status.galatKolom?.sandi_baru ? true : undefined}
            className="h-11 pr-11"
            required
          />
          <button
            type="button"
            onClick={() => setLihat((v) => !v)}
            aria-label={lihat ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            className="text-muted-foreground hover:text-ink focus-visible:ring-ring absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2"
          >
            {lihat ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
          </button>
        </div>
        {status.galatKolom?.sandi_baru && (
          <p className="text-destructive text-sm">{status.galatKolom.sandi_baru}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="konfirmasi-sandi">Ulangi kata sandi baru</Label>
        <Input
          id="konfirmasi-sandi"
          name="konfirmasi_sandi"
          type={lihat ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Ketik ulang kata sandi baru"
          aria-invalid={status.galatKolom?.konfirmasi_sandi ? true : undefined}
          className="h-11"
          required
        />
        {status.galatKolom?.konfirmasi_sandi && (
          <p className="text-destructive text-sm">{status.galatKolom.konfirmasi_sandi}</p>
        )}
      </div>

      <Button type="submit" variant="outline" className="h-11 rounded-full px-6 font-bold" disabled={menunggu}>
        {menunggu ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" aria-hidden="true" />}
        Perbarui kata sandi
      </Button>
    </form>
  );
}
