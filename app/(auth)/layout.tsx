import { MaskotBuku } from "@/components/gamifikasi/maskot-buku";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-brand-soft/55 flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="mb-6 flex flex-col items-center gap-3">
        <MaskotBuku className="size-16 border-white" />
        <Logo />
      </div>
      <main className="w-full max-w-md">{children}</main>
      <p className="text-muted-foreground mt-8 max-w-sm text-center text-xs">
        Asesmen kelancaran membaca nyaring untuk guru Sekolah Dasar, dengan laporan ringkas bagi
        orang tua.
      </p>
    </div>
  );
}
