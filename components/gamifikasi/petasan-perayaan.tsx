"use client";

import { motion, useReducedMotion } from "framer-motion";

const WARNA = ["var(--brand)", "var(--bintang)", "var(--warm)", "var(--sky-brand)", "var(--lavender-ink)"] as const;

/** 3 titik ledakan petasan deterministik (kiri-atas, kanan-atas, tengah-atas) agar aman untuk SSR. */
const TITIK_PETASAN = [
  { x: "20%", y: "24%", tunda: 0.05 },
  { x: "80%", y: "22%", tunda: 0.35 },
  { x: "50%", y: "14%", tunda: 0.65 },
] as const;

const PERCIKAN = Array.from({ length: 12 }, (_, i) => {
  const sudut = (i * 30 * Math.PI) / 180;
  const jarak = 58 + (i % 3) * 26;
  return {
    dx: Math.round(Math.cos(sudut) * jarak),
    dy: Math.round(Math.sin(sudut) * jarak),
    warna: WARNA[i % WARNA.length],
    ukuran: i % 2 === 0 ? 10 : 7,
  };
});

const KONFETI = Array.from({ length: 28 }, (_, i) => ({
  kiri: `${(i * 31 + 4) % 94 + 3}%`,
  tunda: (i % 7) * 0.14,
  durasi: 2.2 + (i % 4) * 0.45,
  geserX: ((i % 5) - 2) * 26,
  putar: (i % 2 === 0 ? 1 : -1) * (180 + (i % 4) * 70),
  warna: WARNA[i % WARNA.length],
  lebar: i % 3 === 0 ? 10 : 7,
  tinggi: i % 3 === 0 ? 10 : 16,
  bulat: i % 3 === 0,
}));

/** Animasi ledakan petasan dan hujan konfeti meriah saat anak selesai membaca. */
export function PetasanPerayaan() {
  const kurangiGerak = useReducedMotion();
  if (kurangiGerak) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {TITIK_PETASAN.map((titik, tIdx) => (
        <div key={tIdx} style={{ left: titik.x, top: titik.y }} className="absolute">
          {PERCIKAN.map((p, pIdx) => (
            <motion.span
              key={pIdx}
              className="absolute block rounded-full"
              style={{ width: p.ukuran, height: p.ukuran, backgroundColor: p.warna }}
              initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
              animate={{ x: p.dx, y: p.dy, scale: [0, 1.25, 0.3], opacity: [1, 1, 0] }}
              transition={{ duration: 0.95, delay: titik.tunda, ease: "easeOut", repeat: 1, repeatDelay: 1.6 }}
            />
          ))}
        </div>
      ))}

      {KONFETI.map((k, idx) => (
        <motion.span
          key={idx}
          className="absolute top-0 block"
          style={{
            left: k.kiri,
            width: k.lebar,
            height: k.tinggi,
            borderRadius: k.bulat ? 999 : 3,
            backgroundColor: k.warna,
          }}
          initial={{ y: -24, x: 0, rotate: 0, opacity: 0 }}
          animate={{ y: ["0vh", "105vh"], x: [0, k.geserX], rotate: k.putar, opacity: [0, 1, 1, 0] }}
          transition={{ duration: k.durasi, delay: k.tunda, ease: "easeIn" }}
        />
      ))}
    </div>
  );
}
