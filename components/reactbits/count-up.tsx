"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

interface CountUpProps {
  to: number;
  from?: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function CountUp({ to, from = 0, duration = 1.1, decimals = 0, prefix = "", suffix = "", className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const terlihat = useInView(ref, { once: true, amount: 0.4 });
  const kurangiGerak = useReducedMotion();
  const [nilai, setNilai] = useState(kurangiGerak ? to : from);

  useEffect(() => {
    if (!terlihat) return;
    if (kurangiGerak) { setNilai(to); return; }
    const kontrol = animate(from, to, { duration, ease: "easeOut", onUpdate: setNilai });
    return () => kontrol.stop();
  }, [terlihat, from, to, duration, kurangiGerak]);

  return (
    <span ref={ref} className={className}>
      {prefix}{nilai.toLocaleString("id-ID", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}
    </span>
  );
}
