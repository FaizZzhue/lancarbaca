import { Logo } from "@/components/logo";

export function KakiBeranda() {
  return (
    <footer className="bg-card border-border border-t">
      <div className="text-muted-foreground mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center text-sm sm:flex-row sm:text-left">
        <div className="space-y-1.5">
          <Logo />
          <p className="text-xs">
            Sahabat membaca nyaring untuk anak Sekolah Dasar · Gratis &amp; tanpa rekaman audio.
          </p>
        </div>
        <p className="text-xs">
          &copy; {new Date().getFullYear()} LancarBaca. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
