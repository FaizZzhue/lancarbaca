"use client";

import { motion, MotionConfig } from "framer-motion";
import { Award, CheckCircle2, Sparkles, Target, Users } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatistikKelasProps {
  jumlahSiswa: number;
  sudahDinilai: number;
  rerataKcpm: number | null;
  rerataAkurasi: number | null;
  targetKcpm: number | null;
  mencapaiTarget: number;
  diBawahTarget: number;
}

/**
 * Empat kartu statistik visual interaktif untuk dasbor guru:
 * cincin progres KCPM vs target, bar progres penilaian, distribusi capaian, dan meter akurasi.
 */
export function StatistikKelas({
  jumlahSiswa,
  sudahDinilai,
  rerataKcpm,
  rerataAkurasi,
  targetKcpm,
  mencapaiTarget,
  diBawahTarget,
}: StatistikKelasProps) {
  const persenDinilai = jumlahSiswa > 0 ? Math.round((sudahDinilai / jumlahSiswa) * 100) : 0;
  const persenTarget =
    targetKcpm && rerataKcpm !== null
      ? Math.min(100, Math.round((rerataKcpm / targetKcpm) * 100))
      : null;
  const belumDinilai = Math.max(0, jumlahSiswa - sudahDinilai);

  const pCapai = jumlahSiswa > 0 ? (mencapaiTarget / jumlahSiswa) * 100 : 0;
  const pBawah = jumlahSiswa > 0 ? (diBawahTarget / jumlahSiswa) * 100 : 0;
  const pBelum = jumlahSiswa > 0 ? (belumDinilai / jumlahSiswa) * 100 : 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KartuKcpmGauge
          rerataKcpm={rerataKcpm}
          targetKcpm={targetKcpm}
          persenTarget={persenTarget}
        />

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="bg-card border-border flex flex-col justify-between rounded-3xl border p-5 shadow-xs"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Cakupan Asesmen
              </p>
              <p className="font-heading text-ink mt-1 text-3xl font-extrabold tabular-nums">
                {sudahDinilai}
                <span className="text-muted-foreground text-lg font-semibold">
                  /{jumlahSiswa}
                </span>
              </p>
            </div>
            <span className="bg-sky-soft text-sky-ink flex size-10 shrink-0 items-center justify-center rounded-2xl">
              <Users className="size-5" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-muted-foreground">Sudah dinilai</span>
              <span className="text-sky-ink font-bold tabular-nums">{persenDinilai}%</span>
            </div>
            <div
              role="progressbar"
              aria-label="Persentase siswa sudah dinilai"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={persenDinilai}
              className="bg-secondary h-2.5 overflow-hidden rounded-full"
            >
              <motion.div
                className="bg-sky-brand h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${persenDinilai}%` }}
                transition={{ duration: 0.65, ease: "easeOut" }}
              />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-card border-border flex flex-col justify-between rounded-3xl border p-5 shadow-xs"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Rerata Akurasi
              </p>
              <p className="font-heading text-ink mt-1 text-3xl font-extrabold tabular-nums">
                {rerataAkurasi !== null ? `${rerataAkurasi.toLocaleString("id-ID")}%` : "–"}
              </p>
            </div>
            <span className="bg-lavender-soft text-lavender-ink flex size-10 shrink-0 items-center justify-center rounded-2xl">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-muted-foreground">Ketepatan baca</span>
              <span className="text-brand-ink font-semibold">
                {rerataAkurasi === null
                  ? "Belum ada data"
                  : rerataAkurasi >= 95
                    ? "Sangat baik"
                    : rerataAkurasi >= 90
                      ? "Baik"
                      : "Perlu latihan"}
              </span>
            </div>
            <div className="bg-secondary h-2.5 overflow-hidden rounded-full">
              <motion.div
                className="bg-brand h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${rerataAkurasi ?? 0}%` }}
                transition={{ duration: 0.65, ease: "easeOut" }}
              />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          className="bg-card border-border flex flex-col justify-between rounded-3xl border p-5 shadow-xs"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Status Target
              </p>
              <p className="font-heading text-ink mt-1 text-3xl font-extrabold tabular-nums">
                {targetKcpm ? mencapaiTarget : "–"}
                {targetKcpm && (
                  <span className="text-muted-foreground ml-1.5 text-sm font-medium">
                    capai ·{" "}
                    <span className={cn(diBawahTarget > 0 && "text-warm-ink font-bold")}>
                      {diBawahTarget} perlu bantu
                    </span>
                  </span>
                )}
              </p>
            </div>
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-2xl",
                diBawahTarget > 0
                  ? "bg-warm-soft text-warm-ink"
                  : "bg-brand-soft text-brand-ink",
              )}
            >
              {diBawahTarget > 0 ? (
                <Target className="size-5" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="size-5" aria-hidden="true" />
              )}
            </span>
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="bg-secondary flex h-2.5 overflow-hidden rounded-full">
              {pCapai > 0 && (
                <div
                  className="bg-target-capai h-full"
                  style={{ width: `${pCapai}%` }}
                  title={`Mencapai target: ${mencapaiTarget}`}
                />
              )}
              {pBawah > 0 && (
                <div
                  className="bg-target-bawah h-full"
                  style={{ width: `${pBawah}%` }}
                  title={`Di bawah target: ${diBawahTarget}`}
                />
              )}
              {pBelum > 0 && (
                <div
                  className="bg-muted-foreground/25 h-full"
                  style={{ width: `${pBelum}%` }}
                  title={`Belum dinilai: ${belumDinilai}`}
                />
              )}
            </div>
            <p className="text-muted-foreground text-xs">
              {targetKcpm
                ? `${mencapaiTarget} capai · ${diBawahTarget} di bawah · ${belumDinilai} belum`
                : "Atur target KCPM di pengaturan kelas"}
            </p>
          </div>
        </motion.div>
      </div>
    </MotionConfig>
  );
}

function KartuKcpmGauge({
  rerataKcpm,
  targetKcpm,
  persenTarget,
}: {
  rerataKcpm: number | null;
  targetKcpm: number | null;
  persenTarget: number | null;
}) {
  const keliling = 2 * Math.PI * 26;
  const rasio = persenTarget !== null ? persenTarget / 100 : rerataKcpm ? 0.7 : 0;
  const offset = keliling * (1 - rasio);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="border-brand/35 bg-brand-soft/65 flex items-center justify-between gap-3 rounded-3xl border p-5 shadow-xs"
    >
      <div className="min-w-0 space-y-1">
        <p className="text-brand-ink text-xs font-bold tracking-wide uppercase">Rerata KCPM</p>
        <p className="font-heading text-ink text-4xl font-extrabold tabular-nums">
          {rerataKcpm ?? "–"}
        </p>
        <p className="text-muted-foreground text-xs">
          {targetKcpm ? `Target kelas ${targetKcpm} KCPM` : "Sesi terakhir tiap siswa"}
        </p>
      </div>

      <div className="relative flex size-16 shrink-0 items-center justify-center">
        <svg viewBox="0 0 64 64" className="size-16 -rotate-90" aria-hidden="true">
          <circle cx="32" cy="32" r="26" fill="none" stroke="var(--card)" strokeWidth="7" />
          <motion.circle
            cx="32"
            cy="32"
            r="26"
            fill="none"
            stroke="var(--brand)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={keliling}
            initial={{ strokeDashoffset: keliling }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.75, ease: "easeOut" }}
          />
        </svg>
        <span className="font-heading text-brand-ink absolute text-xs font-extrabold tabular-nums">
          {persenTarget !== null ? (
            `${persenTarget}%`
          ) : (
            <Award className="size-4" aria-hidden="true" />
          )}
        </span>
      </div>
    </motion.div>
  );
}
