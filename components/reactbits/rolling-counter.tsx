"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface RollingCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

const DIGIT = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/** Adaptasi React Bits Counter: angka bergulir vertikal bergaya papan skor permainan. */
export function RollingCounter({ value, prefix = "", suffix = "", className }: RollingCounterProps) {
  const kurangiGerak = useReducedMotion();
  const teks = Math.max(0, Math.round(value)).toLocaleString("id-ID");

  if (kurangiGerak) {
    return (
      <span className={cn("inline-flex items-baseline tabular-nums", className)}>
        {prefix}{teks}{suffix}
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-baseline tabular-nums", className)} aria-label={`${prefix}${teks}${suffix}`}>
      {prefix && <span aria-hidden="true">{prefix}</span>}
      {teks.split("").map((kar, i) => {
        if (!/\d/.test(kar)) {
          return (
            <span key={`sep-${i}`} aria-hidden="true">
              {kar}
            </span>
          );
        }
        const angka = Number(kar);
        return (
          <span key={`d-${i}`} aria-hidden="true" className="relative inline-block h-[1.1em] overflow-hidden align-bottom leading-[1.1em]">
            <motion.span
              animate={{ y: `${-angka * 10}%` }}
              transition={{ type: "spring", stiffness: 200, damping: 24 }}
              className="flex flex-col"
            >
              {DIGIT.map((d) => (
                <span key={d} className="block h-[1.1em] leading-[1.1em]">
                  {d}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
      {suffix && <span aria-hidden="true">{suffix}</span>}
    </span>
  );
}
