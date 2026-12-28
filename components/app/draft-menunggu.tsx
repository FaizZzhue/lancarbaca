"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { bacaDraft } from "@/lib/sesi-draft";

const tanpaLangganan = () => () => {};

/** Pengingat hasil sesi yang belum disimpan, bila guru berpindah halaman sebelum menyimpan. */
export function DraftMenunggu() {
  // Dirender ulang tiap pindah halaman, sehingga draf dibaca lagi.
  const path = usePathname();
  const nama = useSyncExternalStore(
    tanpaLangganan,
    () => bacaDraft()?.namaSiswa ?? null,
    () => null,
  );
  if (!nama || path === "/sesi/hasil") return null;
  return (
    <div role="status" className="bg-accent border-b text-sm [body:has([data-membaca])_&]:hidden">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-1">
        <p>
          Hasil membaca <strong>{nama}</strong> belum disimpan.
        </p>
        <Link
          href="/sesi/hasil"
          className="flex min-h-11 shrink-0 items-center font-semibold underline underline-offset-2"
        >
          Lihat dan simpan
        </Link>
      </div>
    </div>
  );
}
