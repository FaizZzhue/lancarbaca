"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface KolomProps extends React.ComponentProps<typeof Input> {
  label: string;
  galat?: string;
  petunjuk?: string;
}

/** Kolom isian berlabel dengan pesan galat yang terhubung ke pembaca layar. */
export function Kolom({ label, galat, petunjuk, type, ...props }: KolomProps) {
  const id = useId();
  const [lihat, setLihat] = useState(false);
  const sandi = type === "password";
  const keterangan = galat ? `${id}-galat` : petunjuk ? `${id}-petunjuk` : undefined;

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={sandi && lihat ? "text" : type}
          aria-invalid={galat ? true : undefined}
          aria-describedby={keterangan}
          className="h-11 text-base sm:text-sm"
          {...props}
        />
        {sandi && (
          <button
            type="button"
            onClick={() => setLihat((v) => !v)}
            className="text-muted-foreground hover:text-foreground absolute inset-y-0 right-0 flex w-11 items-center justify-center"
            aria-label={lihat ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          >
            {lihat ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
      </div>
      {galat ? (
        <p id={`${id}-galat`} className="text-destructive text-sm">
          {galat}
        </p>
      ) : (
        petunjuk && (
          <p id={`${id}-petunjuk`} className="text-muted-foreground text-xs">
            {petunjuk}
          </p>
        )
      )}
    </div>
  );
}
