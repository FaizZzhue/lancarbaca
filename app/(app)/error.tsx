"use client";

import { GalatHalaman } from "@/components/galat-halaman";

export default function Galat(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <GalatHalaman {...props} kembali={{ href: "/dasbor", label: "Ke dasbor" }} />;
}
