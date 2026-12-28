import Image from "next/image";
import { cn } from "@/lib/utils";

/** Maskot ramah anak LancarBaca (ilustrasi lokal tanpa ketergantungan eksternal). */
export function MaskotBuku({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "bg-brand-soft border-border relative overflow-hidden rounded-full border-4 shadow-sm",
        className,
      )}
    >
      <Image
        src="/ilustrasi/maskot-baca.jpg"
        alt="Maskot LancarBaca melambai sambil membawa buku"
        width={256}
        height={256}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
