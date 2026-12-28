import { GAYA_LABEL } from "@/constants/gaya-kata";
import type { Label } from "@/types/scoring";
import { cn } from "@/lib/utils";

interface KeteranganLabelProps {
  className?: string;
}

const ITEM_LABEL: [Label, string][] = [
  ["benar", "Benar"],
  ["salah", "Salah"],
  ["terlewat", "Terlewat"],
];

/** Keterangan arti warna/penanda penilaian kata. */
export function KeteranganLabel({ className }: KeteranganLabelProps) {
  return (
    <ul className={cn("text-muted-foreground flex flex-wrap gap-x-5 gap-y-1 text-sm", className)}>
      {ITEM_LABEL.map(([label, nama]) => (
        <li key={label} className="flex items-center gap-1.5">
          <span className={cn("font-reading text-base font-medium", GAYA_LABEL[label])}>kata</span>
          <span>{nama}</span>
        </li>
      ))}
    </ul>
  );
}
