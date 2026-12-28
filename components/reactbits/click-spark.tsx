"use client";

import { useCallback, useEffect, useRef } from "react";

interface ClickSparkProps {
  children: React.ReactNode;
  sparkColors?: readonly string[];
  sparkSize?: number;
  sparkRadius?: number;
  sparkCount?: number;
  duration?: number;
  className?: string;
}

interface Spark {
  x: number;
  y: number;
  angle: number;
  color: string;
  startTime: number;
}

const WARNA_BAWAAN = ["#fbbf24", "#2e7d47", "#d45d0a", "#2563a8"] as const;

export function ClickSpark({ children, sparkColors = WARNA_BAWAAN, sparkSize = 11, sparkRadius = 26, sparkCount = 8, duration = 460, className }: ClickSparkProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Spark[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const renderFrame = useCallback(
    (now: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      sparksRef.current = sparksRef.current.filter((spark) => {
        const elapsed = now - spark.startTime;
        if (elapsed >= duration) return false;
        const progress = elapsed / duration;
        const eased = progress * (2 - progress);
        const dist = eased * sparkRadius;
        const len = sparkSize * (1 - eased);
        ctx.strokeStyle = spark.color;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.globalAlpha = 1 - progress;
        ctx.beginPath();
        ctx.moveTo(spark.x + dist * Math.cos(spark.angle), spark.y + dist * Math.sin(spark.angle));
        ctx.lineTo(spark.x + (dist + len) * Math.cos(spark.angle), spark.y + (dist + len) * Math.sin(spark.angle));
        ctx.stroke();
        return true;
      });

      ctx.globalAlpha = 1;
      rafRef.current = sparksRef.current.length > 0 ? requestAnimationFrame(renderFrame) : null;
    },
    [duration, sparkRadius, sparkSize],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const now = performance.now();
    for (let i = 0; i < sparkCount; i++) {
      sparksRef.current.push({ x: e.clientX, y: e.clientY, angle: (2 * Math.PI * i) / sparkCount + (i % 2) * 0.2, color: sparkColors[i % sparkColors.length], startTime: now });
    }
    if (rafRef.current === null) rafRef.current = requestAnimationFrame(renderFrame);
  };

  return (
    <div onPointerDown={handlePointerDown} className={className}>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 h-full w-full" />
      {children}
    </div>
  );
}
