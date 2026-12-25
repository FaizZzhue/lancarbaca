import { BookOpen, Gamepad2, LayoutDashboard, Library, Mic, Users } from "lucide-react";
import type { ItemNavGuru, ItemNavSitus } from "@/types/navigasi";

export const MENU_SIDEBAR_GURU: readonly ItemNavGuru[] = [
  { href: "/dasbor", label: "Dashboard", labelSingkat: "Dashboard", ikon: LayoutDashboard },
  { href: "/asesmen", label: "Game Asesmen", labelSingkat: "Asesmen", ikon: Gamepad2 },
  { href: "/kelas", label: "Kelas & Siswa", labelSingkat: "Kelas", ikon: Users },
  { href: "/teks", label: "Bank Teks", labelSingkat: "Teks", ikon: BookOpen },
  { href: "/pojok-baca", label: "Pojok Baca", labelSingkat: "Pojok", ikon: Library },
] as const;

export const MENU_BAWAH_GURU: readonly ItemNavGuru[] = [
  { href: "/dasbor", label: "Dashboard", labelSingkat: "Dashboard", ikon: LayoutDashboard },
  { href: "/kelas", label: "Kelas", labelSingkat: "Kelas", ikon: Users },
  { href: "/asesmen", label: "Asesmen", labelSingkat: "Asesmen", ikon: Mic, utama: true },
  { href: "/teks", label: "Teks", labelSingkat: "Teks", ikon: BookOpen },
  { href: "/pojok-baca", label: "Pojok Baca", labelSingkat: "Pojok", ikon: Library },
] as const;

export const MENU_SITUS: readonly ItemNavSitus[] = [
  { id: "cara-kerja", href: "/#cara-kerja", label: "Petualangan" },
  { id: "taman-cerita", href: "/#taman-cerita", label: "Taman Cerita" },
  { id: "fakta-seru", href: "/#fakta-seru", label: "Fakta Seru" },
  { id: "pojok-baca", href: "/pojok-baca", label: "Pojok Baca" },
] as const;
