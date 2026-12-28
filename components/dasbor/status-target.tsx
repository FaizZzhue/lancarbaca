import { CircleAlert, CircleCheck, CircleDashed, Minus } from "lucide-react";
import type { StatusTarget } from "@/types/dasbor";
import { cn } from "@/lib/utils";

const ISI: Record<StatusTarget, { label: string; ikon: typeof CircleCheck; kelas: string }> = {
  capai: { label: "Mencapai target", ikon: CircleCheck, kelas: "text-target-capai" },
  bawah: { label: "Di bawah target", ikon: CircleAlert, kelas: "text-target-bawah" },
  "tanpa-target": { label: "Tanpa target", ikon: Minus, kelas: "text-muted-foreground" },
  "belum-dinilai": { label: "Belum dinilai", ikon: CircleDashed, kelas: "text-muted-foreground" },
};

/** Status selalu ikon + teks, tidak hanya warna. */
export function StatusTargetLabel({ status }: { status: StatusTarget }) {
  const { label, ikon: Ikon, kelas } = ISI[status];
  return (
    <span className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap">
      <Ikon className={cn("size-4 shrink-0", kelas)} aria-hidden="true" />
      {label}
    </span>
  );
}
