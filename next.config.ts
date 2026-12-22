import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Laporan orang tua dibuka lewat tautan rahasia: jangan disimpan, diindeks, atau dibocorkan.
  headers: async () => [
    {
      source: "/laporan/:path*",
      headers: [
        { key: "Cache-Control", value: "private, no-store" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
      ],
    },
  ],
};

export default nextConfig;
