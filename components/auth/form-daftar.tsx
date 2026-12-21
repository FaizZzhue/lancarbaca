"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { daftar } from "@/app/(auth)/actions";
import type { StatusForm } from "@/lib/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Kolom } from "@/components/kolom";

export function FormDaftar() {
  const [status, aksi, menunggu] = useActionState<StatusForm, FormData>(daftar, {});

  if (status.info) {
    return (
      <Alert>
        <CheckCircle2 />
        <AlertTitle>Periksa email Anda</AlertTitle>
        <AlertDescription>
          <p>{status.info}</p>
          <Link href="/masuk" className="text-primary mt-2 inline-block font-semibold">
            Ke halaman masuk
          </Link>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form action={aksi} className="space-y-4" noValidate>
      {status.galat && (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{status.galat}</AlertDescription>
        </Alert>
      )}
      <Kolom
        label="Nama lengkap"
        name="nama"
        autoComplete="name"
        defaultValue={status.nilai?.nama}
        galat={status.galatKolom?.nama}
        required
      />
      <Kolom
        label="Nama sekolah"
        name="sekolah"
        autoComplete="organization"
        placeholder="mis. SD Negeri 1 Palembang"
        defaultValue={status.nilai?.sekolah}
        galat={status.galatKolom?.sekolah}
        petunjuk="Opsional"
      />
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
        autoComplete="new-password"
        galat={status.galatKolom?.sandi}
        petunjuk="Minimal 8 karakter"
        required
      />
      <Button type="submit" className="h-11 w-full text-base" disabled={menunggu}>
        {menunggu && <Loader2 className="animate-spin" />} Daftar
      </Button>
      <p className="text-muted-foreground text-center text-sm">
        Sudah punya akun?{" "}
        <Link href="/masuk" className="text-primary font-semibold hover:underline">
          Masuk
        </Link>
      </p>
    </form>
  );
}
