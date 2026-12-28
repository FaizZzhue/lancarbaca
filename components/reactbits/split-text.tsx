"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SplitTextProps {
  text: string;
  className?: string;
  delayStep?: number;
}

/**
 * Adaptasi pola React Bits SplitText:
 * memunculkan judul kata demi kata dengan pantulan pegas ramah anak saat masuk layar.
 */
export function SplitText({ text, className, delayStep = 0.055 }: SplitTextProps) {
  const kurangiGerak = useReducedMotion();
  const kata = text.split(" ");

  if (kurangiGerak) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={cn("inline-flex flex-wrap gap-x-[0.26em]", className)}>
      {kata.map((k, i) => (
        <motion.span
          key={`${k}-${i}`}
          initial={{ opacity: 0, y: 18, rotate: -2 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 20,
            delay: i * delayStep,
          }}
          className="inline-block"
        >
          {k}
        </motion.span>
      ))}
    </span>
  );
}
