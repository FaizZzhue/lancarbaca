"use client";

import { useEffect, useState } from "react";
import { MENU_SITUS } from "@/constants/navigasi";

const GARIS = 112;

export function useBagianSitus(path: string) {
  const [bagian, setBagian] = useState<string | null>(null);

  useEffect(() => {
    if (path !== "/") return;
    const hitung = () => {
      const terlihat = MENU_SITUS.find(({ id }) => {
        const kotak = document.getElementById(id)?.getBoundingClientRect();
        return kotak && kotak.top <= GARIS && kotak.bottom > GARIS;
      });
      setBagian(terlihat?.id ?? null);
    };
    hitung();
    window.addEventListener("scroll", hitung, { passive: true });
    window.addEventListener("resize", hitung);
    return () => {
      window.removeEventListener("scroll", hitung);
      window.removeEventListener("resize", hitung);
    };
  }, [path]);

  return bagian;
}
