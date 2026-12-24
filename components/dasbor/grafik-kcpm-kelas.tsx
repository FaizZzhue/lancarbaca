"use client";

import { BarChart3, PieChart as PieIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { sumbuKcpm, type BarisSiswa } from "@/lib/dasbor";
import { cn } from "@/lib/utils";

const config = {
  kcpm: { label: "KCPM" },
} satisfies ChartConfig;

const WARNA = {
  capai: "var(--target-capai)",
  bawah: "var(--target-bawah)",
  belum: "var(--muted-foreground)",
};
const TINGGI_BARIS = 38;

type ModeGrafik = "batang" | "distribusi";
type FilterStatus = "semua" | "capai" | "bawah";

interface Titik {
  id: string;
  nama: string;
  kcpm: number;
  akurasi: number;
  status: BarisSiswa["status"];
}

/**
 * Panel grafik interaktif dasbor guru:
 * - Tab "Per Siswa": batang horizontal KCPM berujung bulat dengan label angka langsung & filter status.
 * - Tab "Distribusi": grafik donut proporsi siswa mencapai target, perlu perhatian, dan belum dinilai.
 */
export function GrafikKcpmKelas({ siswa, target }: { siswa: BarisSiswa[]; target: number | null }) {
  const router = useRouter();
  const [mode, setMode] = useState<ModeGrafik>("batang");
  const [filter, setFilter] = useState<FilterStatus>("semua");

  const semuaTitik: Titik[] = siswa
    .filter((s) => s.sesiTerakhir)
    .map((s) => ({
      id: s.id,
      nama: s.nama_panggilan,
      kcpm: s.sesiTerakhir!.kcpm,
      akurasi: s.sesiTerakhir!.akurasi,
      status: s.status,
    }))
    .sort((a, b) => b.kcpm - a.kcpm);

  const dataTampil =
    filter === "semua" ? semuaTitik : semuaTitik.filter((d) => d.status === filter);
  const maks = Math.max(target ?? 0, ...semuaTitik.map((d) => d.kcpm));
  const sumbu = sumbuKcpm(maks);

  const jmlCapai = siswa.filter((s) => s.status === "capai").length;
  const jmlBawah = siswa.filter((s) => s.status === "bawah").length;
  const jmlBelum = siswa.filter((s) => s.status === "belum-dinilai").length;
  const jmlTanpaTarget = siswa.filter((s) => s.status === "tanpa-target").length;

  const dataDonut =
    target !== null
      ? [
          { nama: "Mencapai target", nilai: jmlCapai, warna: WARNA.capai },
          { nama: "Di bawah target", nilai: jmlBawah, warna: WARNA.bawah },
          { nama: "Belum dinilai", nilai: jmlBelum, warna: "var(--border)" },
        ].filter((d) => d.nilai > 0)
      : [
          { nama: "Sudah dinilai", nilai: jmlTanpaTarget, warna: WARNA.capai },
          { nama: "Belum dinilai", nilai: jmlBelum, warna: "var(--border)" },
        ].filter((d) => d.nilai > 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Jenis tampilan grafik"
          className="bg-secondary inline-flex rounded-full p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "batang"}
            onClick={() => setMode("batang")}
            className={cn(
              "focus-visible:ring-ring inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors outline-none focus-visible:ring-2",
              mode === "batang"
                ? "bg-card text-ink shadow-xs"
                : "text-muted-foreground hover:text-ink",
            )}
          >
            <BarChart3 className="size-3.5" aria-hidden="true" /> Per Siswa
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "distribusi"}
            onClick={() => setMode("distribusi")}
            className={cn(
              "focus-visible:ring-ring inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors outline-none focus-visible:ring-2",
              mode === "distribusi"
                ? "bg-card text-ink shadow-xs"
                : "text-muted-foreground hover:text-ink",
            )}
          >
            <PieIcon className="size-3.5" aria-hidden="true" /> Distribusi
          </button>
        </div>

        {mode === "batang" && target !== null && (
          <div className="flex flex-wrap gap-1.5" aria-label="Saring status siswa">
            {(
              [
                ["semua", "Semua"],
                ["capai", "Capai target"],
                ["bawah", "Perlu perhatian"],
              ] as const
            ).map(([kunci, label]) => (
              <button
                key={kunci}
                type="button"
                aria-pressed={filter === kunci}
                onClick={() => setFilter(kunci)}
                className={cn(
                  "focus-visible:ring-ring h-8 cursor-pointer rounded-full border px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-2",
                  filter === kunci
                    ? "bg-brand border-brand text-white"
                    : "bg-card text-muted-foreground hover:text-ink",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {mode === "batang" ? (
        <div className="space-y-3">
          {target !== null && (
            <ul className="text-muted-foreground flex flex-wrap gap-x-5 gap-y-1 text-xs">
              <li className="flex items-center gap-1.5">
                <span className="bg-target-capai size-2.5 rounded-full" aria-hidden="true" />
                Mencapai target ({jmlCapai})
              </li>
              <li className="flex items-center gap-1.5">
                <span className="bg-target-bawah size-2.5 rounded-full" aria-hidden="true" />
                Di bawah target ({jmlBawah})
              </li>
              <li className="flex items-center gap-1.5">
                <span
                  className="border-brand w-4 border-t-2 border-dashed"
                  aria-hidden="true"
                />
                Target {target} KCPM
              </li>
            </ul>
          )}

          {dataTampil.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center text-sm">
              Tidak ada siswa pada filter ini.
            </p>
          ) : (
            <ChartContainer
              config={config}
              className="aspect-auto w-full"
              style={{ height: Math.max(160, dataTampil.length * TINGGI_BARIS + 40) }}
              role="img"
              aria-label={`Grafik KCPM terakhir ${dataTampil.length} siswa${target ? `, target ${target}` : ""}.`}
            >
              <BarChart
                data={dataTampil}
                layout="vertical"
                margin={{ left: 4, right: 38, top: 6, bottom: 4 }}
              >
                <CartesianGrid horizontal={false} strokeDasharray="3 4" stroke="var(--border)" />
                <XAxis
                  type="number"
                  domain={[0, sumbu.batas]}
                  ticks={sumbu.ticks}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={6}
                />
                <YAxis
                  type="category"
                  dataKey="nama"
                  width={92}
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  tick={{ fontSize: 13 }}
                />
                <ChartTooltip
                  cursor={{ fill: "var(--brand-soft)", opacity: 0.45 }}
                  content={({ active, payload }) => {
                    const d = payload?.[0]?.payload as Titik | undefined;
                    if (!active || !d) return null;
                    return (
                      <div className="bg-card border-border rounded-2xl border px-3.5 py-2.5 text-sm shadow-md">
                        <p className="font-heading text-ink font-bold">{d.nama}</p>
                        <p className="mt-0.5 tabular-nums">
                          <span className="font-bold">{d.kcpm}</span> KCPM ·{" "}
                          {d.akurasi.toLocaleString("id-ID")}% akurasi
                        </p>
                        {target !== null && (
                          <p className="text-muted-foreground text-xs">
                            {d.status === "capai"
                              ? `Melampaui target ${target}`
                              : `${target - d.kcpm} kata lagi ke target ${target}`}
                          </p>
                        )}
                        <p className="text-brand-ink mt-1 text-xs font-medium">
                          Klik batang untuk riwayat →
                        </p>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="kcpm"
                  barSize={22}
                  radius={[0, 10, 10, 0]}
                  className="cursor-pointer"
                  onClick={(d) => router.push(`/siswa/${(d.payload as Titik).id}`)}
                >
                  {dataTampil.map((d) => (
                    <Cell key={d.id} fill={d.status === "bawah" ? WARNA.bawah : WARNA.capai} />
                  ))}
                  <LabelList
                    dataKey="kcpm"
                    position="right"
                    className="fill-foreground text-xs font-bold tabular-nums"
                  />
                </Bar>
                {target !== null && (
                  <ReferenceLine
                    x={target}
                    stroke="var(--brand)"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                    ifOverflow="extendDomain"
                  />
                )}
              </BarChart>
            </ChartContainer>
          )}
        </div>
      ) : (
        <div className="grid items-center gap-6 py-2 sm:grid-cols-[14rem_1fr]">
          <div className="relative mx-auto size-52">
            <ChartContainer config={config} className="size-full">
              <PieChart>
                <Pie
                  data={dataDonut}
                  dataKey="nilai"
                  nameKey="nama"
                  innerRadius={58}
                  outerRadius={86}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {dataDonut.map((entry) => (
                    <Cell key={entry.nama} fill={entry.warna} />
                  ))}
                </Pie>
                <ChartTooltip
                  content={({ active, payload }) => {
                    const item = payload?.[0]?.payload as
                      | { nama: string; nilai: number }
                      | undefined;
                    if (!active || !item) return null;
                    return (
                      <div className="bg-card border-border rounded-xl border px-3 py-1.5 text-xs shadow-sm">
                        <span className="font-semibold">{item.nama}:</span>{" "}
                        <span className="tabular-nums">{item.nilai} siswa</span>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ChartContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="font-heading text-ink text-3xl font-extrabold tabular-nums">
                {siswa.length > 0 && target !== null
                  ? `${Math.round((jmlCapai / Math.max(1, jmlCapai + jmlBawah)) * 100)}%`
                  : `${semuaTitik.length}`}
              </p>
              <p className="text-muted-foreground text-[11px] font-medium">
                {target !== null ? "capai target" : "sudah dinilai"}
              </p>
            </div>
          </div>

          <ul className="space-y-3">
            {dataDonut.map((item) => {
              const persen = siswa.length > 0 ? Math.round((item.nilai / siswa.length) * 100) : 0;
              return (
                <li
                  key={item.nama}
                  className="bg-secondary/60 flex items-center justify-between gap-3 rounded-2xl px-4 py-3"
                >
                  <span className="flex items-center gap-2.5 text-sm font-semibold">
                    <span
                      className="size-3 shrink-0 rounded-full"
                      style={{ backgroundColor: item.warna }}
                      aria-hidden="true"
                    />
                    {item.nama}
                  </span>
                  <span className="text-sm font-bold tabular-nums">
                    {item.nilai} siswa{" "}
                    <span className="text-muted-foreground font-normal">({persen}%)</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
