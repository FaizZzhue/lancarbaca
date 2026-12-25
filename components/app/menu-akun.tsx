"use client";

import { ChevronsUpDown, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { keluar } from "@/app/(auth)/actions";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface MenuAkunProps {
  nama: string;
  sekolah: string | null;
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

export function MenuAkun({ nama, sekolah, lengkap = false }: MenuAkunProps) {
  const huruf = inisial(nama) || "G";

  return (
    <DropdownMenu>
      {lengkap ? (
        <DropdownMenuTrigger
          aria-label={`Menu akun ${nama}`}
          className="hover:bg-secondary focus-visible:ring-ring flex w-full cursor-pointer items-center gap-3 rounded-2xl p-2 text-left transition-colors outline-none focus-visible:ring-2"
        >
          <span className="bg-brand flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-xs">
            {huruf}
          </span>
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
          className="bg-brand hover:bg-brand/90 focus-visible:ring-ring flex size-10 cursor-pointer items-center justify-center rounded-full text-sm font-bold text-white shadow-xs transition-colors outline-none focus-visible:ring-2"
          aria-label={`Akun ${nama}`}
        >
          {huruf}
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
        <form action={keluar}>
          <DropdownMenuItem asChild className="text-destructive focus:text-destructive cursor-pointer rounded-xl px-2.5 py-2 font-medium">
            <button type="submit" className="w-full">
              <LogOut className="size-4" aria-hidden="true" /> Keluar
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
