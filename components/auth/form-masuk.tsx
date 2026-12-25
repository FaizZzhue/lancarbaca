"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { masuk } from "@/app/(auth)/actions";
import type { StatusForm } from "@/types/domain";
import { GalatForm } from "@/components/galat-form";
import { Button } from "@/components/ui/button";
import { Kolom } from "@/components/kolom";

export function FormMasuk({ lanjut, pesanAwal }: { lanjut?: string; pesanAwal?: string }) {
  const [status, aksi, menunggu] = useActionState<StatusForm, FormData>(masuk, {});

  return (
    <form action={aksi} className="space-y-4" noValidate>
      {lanjut && <input type="hidden" name="lanjut" value={lanjut} />}
      <GalatForm status={status} pesanAwal={status.galatKolom ? undefined : pesanAwal} />
      <Kolom
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        defaultValue={status.nilai?.email}
        galat={status.galatKolom?.email}
        required
      />
      <Kolom
        label="Kata sandi"
        name="sandi"
        type="password"
        autoComplete="current-password"
        galat={status.galatKolom?.sandi}
        required
      />
      <Button type="submit" className="h-11 w-full text-base" disabled={menunggu}>
        {menunggu && <Loader2 className="animate-spin" />} Masuk
      </Button>
      <p className="text-muted-foreground text-center text-sm">
        Belum punya akun?{" "}
        <Link href="/daftar" className="text-primary font-semibold hover:underline">
          Daftar sebagai guru
        </Link>
      </p>
    </form>
  );
}
