"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

interface TiltedCardProps {
  children: React.ReactNode;
  maxTilt?: number;
  scaleOnHover?: number;
  className?: string;
}

const SPRING = { stiffness: 260, damping: 24, mass: 0.8 };

export function TiltedCard({ children, maxTilt = 9, scaleOnHover = 1.02, className }: TiltedCardProps) {
  const kurangiGerak = useReducedMotion();
  const rotX = useMotionValue(0);
  const rotY = useMotionValue(0);
  const scale = useMotionValue(1);
  const smoothX = useSpring(rotX, SPRING);
  const smoothY = useSpring(rotY, SPRING);
  const smoothScale = useSpring(scale, SPRING);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (kurangiGerak || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    rotX.set(-((e.clientY - rect.top) / rect.height - 0.5) * maxTilt * 2);
    rotY.set(((e.clientX - rect.left) / rect.width - 0.5) * maxTilt * 2);
    scale.set(scaleOnHover);
  };

  const handleLeave = () => { rotX.set(0); rotY.set(0); scale.set(1); };

  return (
    <div style={{ perspective: 900 }} className="h-full">
      <motion.div
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={kurangiGerak ? undefined : { rotateX: smoothX, rotateY: smoothY, scale: smoothScale, transformStyle: "preserve-3d" }}
        className={cn("h-full will-change-transform", className)}
      >
        {children}
      </motion.div>
    </div>
  );
}
