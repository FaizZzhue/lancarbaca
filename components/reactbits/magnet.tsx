"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

interface MagnetProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

const SPRING = { stiffness: 280, damping: 18, mass: 0.6 };

/**
 * Adaptasi pola React Bits Magnet:
 * tombol atau elemen interaktif tertarik lembut ke arah kursor lalu kembali memantul.
 */
export function Magnet({ children, strength = 0.24, className }: MagnetProps) {
  const kurangiGerak = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, SPRING);
  const smoothY = useSpring(y, SPRING);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (kurangiGerak || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((e.clientY - (rect.top + rect.height / 2)) * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={kurangiGerak ? undefined : { x: smoothX, y: smoothY }}
      className={cn("inline-block", className)}
    >
      {children}
    </motion.div>
  );
}
