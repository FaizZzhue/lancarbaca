import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-secondary/60 flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <Logo className="mb-8" />
      <main className="w-full max-w-md">{children}</main>
      <p className="text-muted-foreground mt-8 max-w-sm text-center text-xs">
        Asesmen kelancaran membaca nyaring untuk guru Sekolah Dasar.
      </p>
    </div>
  );
}
