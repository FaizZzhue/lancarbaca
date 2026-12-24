"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Maskot Kelinci Pembaca bergaya ilustrasi 2D lembut untuk panggung hero
 * (berbeda hewan dari kucing di gambar referensi, tetap ramah anak & melambai ceria).
 */
export function MaskotKelinci({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 180 210"
      className={cn("select-none", className)}
      role="img"
      aria-label="Maskot kelinci pembaca melambai ceria membawa buku"
      animate={{ y: [0, -5, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
    >
      {/* Bayangan lembut di trotoar */}
      <ellipse cx="90" cy="196" rx="44" ry="8" fill="var(--ink)" opacity="0.12" />

      {/* Telinga kelinci kiri & kanan */}
      <motion.g
        style={{ transformOrigin: "72px 58px" }}
        animate={{ rotate: [-3, 3, -3] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <ellipse cx="66" cy="36" rx="13" ry="32" transform="rotate(-12 66 36)" fill="#FFF5E6" stroke="#D9B38C" strokeWidth="2.5" />
        <ellipse cx="66" cy="38" rx="6.5" ry="20" transform="rotate(-12 66 38)" fill="#FAD4C0" />
      </motion.g>
      <motion.g
        style={{ transformOrigin: "108px 58px" }}
        animate={{ rotate: [3, -4, 3] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <ellipse cx="114" cy="36" rx="13" ry="32" transform="rotate(14 114 36)" fill="#FFF5E6" stroke="#D9B38C" strokeWidth="2.5" />
        <ellipse cx="114" cy="38" rx="6.5" ry="20" transform="rotate(14 114 38)" fill="#FAD4C0" />
      </motion.g>

      {/* Kaki */}
      <ellipse cx="73" cy="186" rx="14" ry="9" fill="#FFF5E6" stroke="#D9B38C" strokeWidth="2.5" />
      <ellipse cx="107" cy="186" rx="14" ry="9" fill="#FFF5E6" stroke="#D9B38C" strokeWidth="2.5" />

      {/* Badan berkaos hijau LancarBaca */}
      <rect x="58" y="114" width="64" height="66" rx="28" fill="var(--brand)" />
      {/* Emblem buku kecil di dada */}
      <path d="M81 141c3-1 6-.8 9 1.2 3-2 6-2.2 9-1.2v12c-3-1-6-.8-9 1.2-3-2-6-2.2-9-1.2z" fill="#FFFFFF" />
      <path d="M90 142.2v12" stroke="var(--brand)" strokeWidth="1.8" />

      {/* Tangan kiri memegang buku terbuka oranye */}
      <ellipse cx="52" cy="144" rx="13" ry="9" transform="rotate(-22 52 144)" fill="#FFF5E6" stroke="#D9B38C" strokeWidth="2" />
      <g transform="translate(22 126) rotate(-10)">
        <rect x="0" y="6" width="34" height="24" rx="4" fill="var(--warm)" />
        <rect x="3" y="9" width="13" height="18" rx="2" fill="#FFFFFF" />
        <rect x="18" y="9" width="13" height="18" rx="2" fill="#FFFFFF" />
      </g>

      {/* Tangan kanan melambai ceria */}
      <motion.g
        style={{ transformOrigin: "120px 136px" }}
        animate={{ rotate: [0, -18, 6, -14, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1.4, ease: "easeInOut" }}
      >
        <ellipse cx="134" cy="122" rx="11" ry="18" transform="rotate(34 134 122)" fill="#FFF5E6" stroke="#D9B38C" strokeWidth="2.2" />
      </motion.g>

      {/* Kepala bundar lembut */}
      <ellipse cx="90" cy="88" rx="40" ry="35" fill="#FFF5E6" stroke="#D9B38C" strokeWidth="2.5" />

      {/* Pipi merona */}
      <ellipse cx="64" cy="96" rx="7" ry="4.5" fill="#F9B4AB" opacity="0.7" />
      <ellipse cx="116" cy="96" rx="7" ry="4.5" fill="#F9B4AB" opacity="0.7" />

      {/* Mata kiri berkedip ceria (wink) & mata kanan berbinar */}
      <path d="M68 85c3-4 9-4 12 0" fill="none" stroke="var(--ink)" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="106" cy="84" r="5.5" fill="var(--ink)" />
      <circle cx="108" cy="82" r="2" fill="#FFFFFF" />

      {/* Hidung & senyum ramah */}
      <ellipse cx="90" cy="93" rx="4.5" ry="3.2" fill="#E88D72" />
      <path d="M81 100c3 5 15 5 18 0" fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
    </motion.svg>
  );
}
