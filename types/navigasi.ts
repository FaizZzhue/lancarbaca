import type { LucideIcon } from "lucide-react";

export interface ItemNavGuru {
  href: string;
  label: string;
  labelSingkat: string;
  ikon: LucideIcon;
  utama?: boolean;
}

export interface ItemNavSitus {
  readonly id: string;
  readonly href: string;
  readonly label: string;
}
