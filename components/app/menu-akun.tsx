"use client";

import { LogOut } from "lucide-react";
import { keluar } from "@/app/(auth)/actions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function inisial(nama: string) {
  return nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0]?.toUpperCase())
    .join("");
}

export function MenuAkun({ nama, sekolah }: { nama: string; sekolah: string | null }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="bg-ink focus-visible:ring-ring flex size-10 items-center justify-center rounded-full text-sm font-bold text-white focus-visible:ring-2 focus-visible:outline-none"
        aria-label={`Akun ${nama}`}
      >
        {inisial(nama) || "G"}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate font-semibold">{nama}</p>
          {sekolah && <p className="text-muted-foreground truncate text-xs">{sekolah}</p>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <form action={keluar}>
          <DropdownMenuItem asChild>
            <button type="submit" className="w-full">
              <LogOut /> Keluar
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
