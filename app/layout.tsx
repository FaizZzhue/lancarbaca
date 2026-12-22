import type { Metadata } from "next";
import { Lexend, Montserrat } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
});

const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "LancarBaca — Asesmen Kelancaran Membaca",
    template: "%s · LancarBaca",
  },
  description: "Asesmen kelancaran membaca nyaring otomatis berbasis web untuk guru Sekolah Dasar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${montserrat.variable} ${lexend.variable}`}>
      <body className="antialiased">
        {children}
        <Toaster theme="light" richColors position="top-center" />
      </body>
    </html>
  );
}
