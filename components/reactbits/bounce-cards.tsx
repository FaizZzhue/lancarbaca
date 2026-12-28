"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface BounceCardItem {
  id: string;
  src: string;
  alt: string;
  label: string;
}

interface BounceCardsProps {
  items: readonly BounceCardItem[];
  className?: string;
}

const SUDUT = [-10, -4, 4, 10] as const;

export function BounceCards({ items, className }: BounceCardsProps) {
  const kurangiGerak = useReducedMotion();
  const [sorot, setSorot] = useState<number | null>(null);

  return (
    <div className={cn("relative flex min-h-44 w-full max-w-full items-center justify-center overflow-hidden px-2 py-4 sm:min-h-60", className)}>
      <div className="flex items-center justify-center">
        {items.map((item, i) => {
          const aktif = sorot === i;
          const geser = sorot === null ? 0 : i < sorot ? -16 : i > sorot ? 16 : 0;
          return (
            <motion.button
              key={item.id}
              type="button"
              onMouseEnter={() => setSorot(i)}
              onMouseLeave={() => setSorot(null)}
              onFocus={() => setSorot(i)}
              onBlur={() => setSorot(null)}
              onClick={() => setSorot(aktif ? null : i)}
              aria-label={item.label}
              animate={kurangiGerak ? undefined : { rotate: aktif ? 0 : SUDUT[i % SUDUT.length], x: geser, y: aktif ? -12 : 0, scale: aktif ? 1.08 : 1 }}
              transition={{ type: "spring", stiffness: 320, damping: 20 }}
              style={{ zIndex: aktif ? 20 : i + 1 }}
              className="bg-card border-border focus-visible:ring-ring relative -ml-6 first:ml-0 w-24 shrink-0 cursor-pointer overflow-hidden rounded-2xl border-3 shadow-md outline-none focus-visible:ring-2 sm:-ml-6 sm:w-36 sm:border-4"
            >
              <Image src={item.src} alt={item.alt} width={320} height={200} className="aspect-[4/3] w-full object-cover" />
              <span className="text-ink block truncate px-2 py-1.5 text-center text-xs font-bold">{item.label}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
