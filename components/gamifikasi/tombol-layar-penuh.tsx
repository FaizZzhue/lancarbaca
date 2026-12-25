"use client";

import { Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

/** Tombol layar penuh agar Papan Kelas tampil rapi di proyektor sekolah. */
export function TombolLayarPenuh() {
  const [penuh, setPenuh] = useState(false);

  useEffect(() => {
    const ubah = () => setPenuh(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", ubah);
    return () => document.removeEventListener("fullscreenchange", ubah);
  }, []);

  const toggle = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      // Peramban tertentu membatasi Fullscreen API; tombol tetap aman diabaikan.
    }
  };

  return (
    <Button type="button" variant="outline" onClick={toggle} className="bg-card/90 h-11 rounded-full px-4 font-semibold">
      {penuh ? (
        <>
          <Minimize2 className="size-4" aria-hidden="true" /> Keluar layar penuh
        </>
      ) : (
        <>
          <Maximize2 className="size-4" aria-hidden="true" /> Layar penuh
        </>
      )}
    </Button>
  );
}
