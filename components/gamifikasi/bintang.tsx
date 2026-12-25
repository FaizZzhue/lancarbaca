import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface IkonBintangProps {
  isi?: boolean;
  className?: string;
}

/** Satu ikon bintang; bintang yang belum diperoleh hanya berupa garis tepi. */
export function IkonBintang({ isi = true, className }: IkonBintangProps) {
  return (
    <Star
      aria-hidden="true"
      className={cn(
        "size-4 shrink-0",
        isi ? "fill-bintang text-bintang-tepi" : "text-muted-foreground/60 fill-none",
        className,
      )}
    />
  );
}
