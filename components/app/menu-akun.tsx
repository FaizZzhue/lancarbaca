"use client";

import { ChevronsUpDown, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { keluar } from "@/app/(auth)/actions";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface MenuAkunProps {
  nama: string;
  sekolah: string | null;
  avatarUrl?: string | null;
  lengkap?: boolean;
}

function inisial(nama: string) {
  return nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0]?.toUpperCase())
    .join("");
}

export function MenuAkun({ nama, sekolah, avatarUrl, lengkap = false }: MenuAkunProps) {
  const [konfirmasiKeluar, setKonfirmasiKeluar] = useState(false);
  const [keluarProses, mulaiKeluar] = useTransition();
  const huruf = inisial(nama) || "G";

  const avatar = (
    <span className="bg-brand flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full text-sm font-bold text-white shadow-xs">
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatarUrl} alt="" className="size-full object-cover" />
      ) : (
        huruf
      )}
    </span>
  );

  return (
    <>
      <DropdownMenu>
        {lengkap ? (
          <DropdownMenuTrigger
            aria-label={`Menu akun ${nama}`}
            className="hover:bg-secondary focus-visible:ring-ring flex w-full cursor-pointer items-center gap-3 rounded-2xl p-2 text-left transition-colors outline-none focus-visible:ring-2"
          >
            {avatar}
            <span className="min-w-0 flex-1">
              <span className="text-ink block truncate text-sm font-bold">{nama}</span>
              <span className="text-muted-foreground block truncate text-xs">
                {sekolah ?? "Akun Guru"}
              </span>
            </span>
            <ChevronsUpDown className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
          </DropdownMenuTrigger>
        ) : (
          <DropdownMenuTrigger
            className="focus-visible:ring-ring cursor-pointer rounded-full outline-none focus-visible:ring-2"
            aria-label={`Akun ${nama}`}
          >
            {avatar}
          </DropdownMenuTrigger>
        )}
        <DropdownMenuContent
          side={lengkap ? "top" : "bottom"}
          align={lengkap ? "start" : "end"}
          sideOffset={8}
          className="w-56 rounded-2xl p-1.5"
        >
          <DropdownMenuLabel className="px-2.5 py-2 font-normal">
            <p className="text-ink truncate text-sm font-bold">{nama}</p>
            <p className="text-muted-foreground truncate text-xs">{sekolah ?? "Akun Guru"}</p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-2.5 py-2 font-medium">
            <Link href="/profil">
              <UserRound className="size-4" aria-hidden="true" /> Profil &amp; Pengaturan
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => setKonfirmasiKeluar(true)}
            className="text-destructive focus:text-destructive cursor-pointer rounded-xl px-2.5 py-2 font-medium"
          >
            <LogOut className="size-4" aria-hidden="true" /> Keluar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={konfirmasiKeluar} onOpenChange={setKonfirmasiKeluar}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Apakah Anda yakin ingin keluar?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda perlu masuk kembali menggunakan email dan kata sandi untuk mengakses dashboard guru.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full" disabled={keluarProses}>Batal</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="rounded-full"
              disabled={keluarProses}
              onClick={() => mulaiKeluar(() => void keluar())}
            >
              {keluarProses ? "Keluar..." : "Ya, keluar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
