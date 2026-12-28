"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface FlipCardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  flipped?: boolean;
  onFlipChange?: (flipped: boolean) => void;
  ariaLabel: string;
  className?: string;
}

const SPRING = { type: "spring" as const, stiffness: 220, damping: 22, mass: 0.9 };

/** Adaptasi React Bits Flip Card: kartu 2 sisi 3D yang berbalik saat diklik atau ditekan keyboard. */
export function FlipCard({ front, back, flipped, onFlipChange, ariaLabel, className }: FlipCardProps) {
  const kurangiGerak = useReducedMotion();
  const [internal, setInternal] = useState(false);
  const terbalik = flipped ?? internal;

  const toggle = () => {
    const baru = !terbalik;
    if (flipped === undefined) setInternal(baru);
    onFlipChange?.(baru);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={terbalik}
      aria-label={ariaLabel}
      style={{ perspective: 1000 }}
      className={cn(
        "focus-visible:ring-ring block h-full w-full cursor-pointer rounded-3xl text-left outline-none focus-visible:ring-2",
        className,
      )}
    >
      <motion.div
        animate={{ rotateY: terbalik ? 180 : 0 }}
        transition={kurangiGerak ? { duration: 0 } : SPRING}
        style={{ transformStyle: "preserve-3d" }}
        className="relative grid h-full w-full"
      >
        <div style={{ backfaceVisibility: "hidden" }} className="col-start-1 row-start-1 h-full w-full">
          {front}
        </div>
        <div
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
          className="col-start-1 row-start-1 h-full w-full"
        >
          {back}
        </div>
      </motion.div>
    </button>
  );
}
