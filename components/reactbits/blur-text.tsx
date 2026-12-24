"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface BlurTextProps {
  text: string;
  className?: string;
  delayStep?: number;
}

export function BlurText({ text, className, delayStep = 0.06 }: BlurTextProps) {
  const kurangiGerak = useReducedMotion();
  if (kurangiGerak) return <span className={className}>{text}</span>;

  return (
    <span className={cn("inline-flex flex-wrap gap-x-[0.26em]", className)}>
      {text.split(" ").map((k, i) => (
        <motion.span
          key={`${k}-${i}`}
          initial={{ opacity: 0, filter: "blur(8px)", y: 10 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{ duration: 0.4, delay: i * delayStep, ease: "easeOut" }}
          className="inline-block"
        >
          {k}
        </motion.span>
      ))}
    </span>
  );
}
