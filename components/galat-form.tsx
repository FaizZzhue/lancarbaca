"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { StatusForm } from "@/types/domain";

/**
 * Pesan galat di atas form. Digulir ke layar dan diberi fokus setiap kali aksi gagal,
 * karena di ponsel tombol kirim ada di bawah dan pesannya bisa tidak terlihat.
 */
export function GalatForm({ status, pesanAwal }: { status: StatusForm; pesanAwal?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!status.galat) return;
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "center" });
  }, [status]);

  const pesan = status.galat ?? pesanAwal;
  if (!pesan) return null;
  return (
    <Alert
      ref={ref}
      tabIndex={-1}
      variant="destructive"
      role="alert"
      className="border-destructive/40 bg-destructive/5 outline-none"
    >
      <AlertDescription>
        {pesan}
        {status.tautan && (
          <Link href={status.tautan.href} className="mt-1 block w-fit font-semibold">
            {status.tautan.label}
          </Link>
        )}
      </AlertDescription>
    </Alert>
  );
}
