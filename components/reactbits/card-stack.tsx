"use client";

import { motion, useReducedMotion, type PanInfo } from "framer-motion";
import { cn } from "@/lib/utils";

export interface StackItem {
  id: string;
  konten: React.ReactNode;
}

interface CardStackProps {
  items: readonly StackItem[];
  urutan: readonly string[];
  onGeserBerikut: () => void;
  height?: number;
  className?: string;
}

/** Adaptasi React Bits Stack; tinggi diset lewat style agar kartu absolut tidak kolaps. */
export function CardStack({ items, urutan, onGeserBerikut, height = 350, className }: CardStackProps) {
  const kurangiGerak = useReducedMotion();
  const peta = new Map(items.map((item) => [item.id, item]));
  const tampil = urutan.map((id) => peta.get(id)).filter((v): v is StackItem => Boolean(v)).slice(0, 4);

  const tanganiSelesaiSeret = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 70 || Math.abs(info.velocity.x) > 420) onGeserBerikut();
  };

  return (
    <div style={{ height }} className={cn("relative mx-auto w-full max-w-sm", className)}>
      {[...tampil].reverse().map((card, revIdx) => {
        const depth = tampil.length - 1 - revIdx;
        const teratas = depth === 0;
        const sudut = depth === 0 ? 0 : depth % 2 === 1 ? 4 : -4;
        return (
          <motion.div
            key={card.id}
            drag={teratas && !kurangiGerak ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.65}
            onDragEnd={teratas ? tanganiSelesaiSeret : undefined}
            onClick={teratas ? onGeserBerikut : undefined}
            animate={{ scale: 1 - depth * 0.055, y: depth * 10, rotate: kurangiGerak ? 0 : sudut, opacity: 1 - depth * 0.14, zIndex: tampil.length - depth }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            whileDrag={{ rotate: 6, scale: 1.02 }}
            className={cn("absolute inset-0 select-none", teratas ? "cursor-grab active:cursor-grabbing" : "pointer-events-none")}
          >
            {card.konten}
          </motion.div>
        );
      })}
    </div>
  );
}
