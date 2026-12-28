"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ShinyTextProps {
  text: string;
  className?: string;
}

/** Adaptasi React Bits Shiny Text: kilau cahaya halus yang menyapu teks sorotan. */
export function ShinyText({ text, className }: ShinyTextProps) {
  const kurangiGerak = useReducedMotion();
  if (kurangiGerak) return <span className={className}>{text}</span>;

  return (
    <motion.span
      animate={{ backgroundPosition: ["200% center", "-200% center"] }}
      transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
      style={{
        backgroundImage: "linear-gradient(110deg, currentColor 38%, rgba(255,255,255,0.92) 50%, currentColor 62%)",
        backgroundSize: "240% 100%",
        WebkitBackgroundClip: "text",
      }}
      className={cn("inline-block bg-clip-text", className)}
    >
      {text}
    </motion.span>
  );
}
