"use client";

import { useReducedMotion } from "framer-motion";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface SpotlightCardProps {
  children: React.ReactNode;
  spotlightColor?: string;
  className?: string;
}

export function SpotlightCard({ children, spotlightColor = "rgba(46, 125, 71, 0.12)", className }: SpotlightCardProps) {
  const kurangiGerak = useReducedMotion();
  const [posisi, setPosisi] = useState({ x: 0, y: 0, aktif: false });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (kurangiGerak || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    setPosisi({ x: e.clientX - rect.left, y: e.clientY - rect.top, aktif: true });
  };

  return (
    <div onPointerMove={handleMove} onPointerLeave={() => setPosisi((p) => ({ ...p, aktif: false }))} className={cn("relative overflow-hidden", className)}>
      {!kurangiGerak && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{ opacity: posisi.aktif ? 1 : 0, background: `radial-gradient(280px circle at ${posisi.x}px ${posisi.y}px, ${spotlightColor}, transparent 75%)` }}
        />
      )}
      {children}
    </div>
  );
}
