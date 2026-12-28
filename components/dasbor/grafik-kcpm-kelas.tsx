"use client";

import { BarChart3, PieChart as PieIcon, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Area, AreaChart, Bar, CartesianGrid, Cell, ComposedChart, LabelList, Line, Pie, PieChart, ReferenceLine, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { sumbuKcpm } from "@/lib/dasbor";
import type { BarisSiswa } from "@/types/dasbor";
import { susunDistribusiKelas, susunTitikSiswa, susunTrenHarian } from "@/lib/grafik-dasbor";
import type { ItemDistribusi, SesiRingkasGrafik, TitikSiswa, TitikTren } from "@/types/dasbor";
import { cn } from "@/lib/utils";

const config = { kcpm: { label: "KCPM" }, akurasi: { label: "Akurasi (%)" } } satisfies ChartConfig;

type ModeGrafik = "perbandingan" | "tren" | "distribusi";
type FilterStatus = "semua" | "capai" | "bawah";

interface GrafikKcpmKelasProps {
  siswa: BarisSiswa[];
  sesi?: readonly SesiRingkasGrafik[];
  target: number | null;
}

export function GrafikKcpmKelas({ siswa, sesi = [], target }: GrafikKcpmKelasProps) {
  const router = useRouter();
  const [mode, setMode] = useState<ModeGrafik>("perbandingan");
  const [filter, setFilter] = useState<FilterStatus>("semua");

  const semuaTitik = useMemo(() => susunTitikSiswa(siswa), [siswa]);
  const dataTampil = filter === "semua" ? semuaTitik : semuaTitik.filter((d) => d.status === filter);
  const sumbu = sumbuKcpm(Math.max(target ?? 0, ...semuaTitik.map((d) => d.kcpm), 60));
  const dataTren = useMemo(() => susunTrenHarian(sesi), [sesi]);
  const distribusi = useMemo(() => susunDistribusiKelas(siswa, target), [siswa, target]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" aria-label="Jenis grafik dashboard" className="bg-secondary inline-flex rounded-full p-1">
          {([["perbandingan", "KCPM & Akurasi", BarChart3], ["tren", "Tren Kelas", TrendingUp], ["distribusi", "Distribusi", PieIcon]] as const).map(([id, label, Ikon]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              onClick={() => setMode(id)}
              className={cn(
                "focus-visible:ring-ring inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors outline-none focus-visible:ring-2",
                mode === id ? "bg-card text-ink shadow-xs" : "text-muted-foreground hover:text-ink",
              )}
            >
              <Ikon className="size-3.5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        {mode === "perbandingan" && target !== null && (
          <div className="flex flex-wrap gap-1.5" aria-label="Saring status siswa">
            {([["semua", "Semua"], ["capai", "Capai target"], ["bawah", "Perlu perhatian"]] as const).map(([kunci, label]) => (
              <button
                key={kunci}
                type="button"
                aria-pressed={filter === kunci}
                onClick={() => setFilter(kunci)}
                className={cn(
                  "focus-visible:ring-ring h-8 cursor-pointer rounded-full border px-3 text-xs font-semibold transition-colors outline-none focus-visible:ring-2",
                  filter === kunci ? "bg-brand border-brand text-white" : "bg-card text-muted-foreground hover:text-ink",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {mode === "perbandingan" && (
        <GrafikPerbandingan data={dataTampil} sumbu={sumbu} target={target} jmlCapai={distribusi.jmlCapai} jmlBawah={distribusi.jmlBawah} onPilih={(id) => router.push(`/siswa/${id}`)} />
      )}
      {mode === "tren" && <GrafikTren data={dataTren} sumbu={sumbu} target={target} />}
      {mode === "distribusi" && (
        <GrafikDistribusi item={distribusi.item} totalSiswa={siswa.length} sudahDinilai={semuaTitik.length} jmlCapai={distribusi.jmlCapai} jmlBawah={distribusi.jmlBawah} target={target} />
      )}
    </div>
  );
}

interface GrafikPerbandinganProps {
  data: readonly TitikSiswa[];
  sumbu: { batas: number; ticks: number[] };
  target: number | null;
  jmlCapai: number;
  jmlBawah: number;
  onPilih: (id: string) => void;
}

function GrafikPerbandingan({ data, sumbu, target, jmlCapai, jmlBawah, onPilih }: GrafikPerbandinganProps) {
  return (
    <div className="space-y-3">
      <ul className="text-muted-foreground flex flex-wrap gap-x-5 gap-y-1 text-xs">
        <li className="flex items-center gap-1.5"><span className="bg-target-capai size-2.5 rounded-full" aria-hidden="true" /> KCPM capai target ({jmlCapai})</li>
        {target !== null && <li className="flex items-center gap-1.5"><span className="bg-target-bawah size-2.5 rounded-full" aria-hidden="true" /> Di bawah target ({jmlBawah})</li>}
        <li className="flex items-center gap-1.5"><span className="bg-bintang border-bintang-tepi size-2.5 rounded-full border" aria-hidden="true" /> Akurasi (%)</li>
        {target !== null && <li className="flex items-center gap-1.5"><span className="border-brand w-4 border-t-2 border-dashed" aria-hidden="true" /> Target {target} KCPM</li>}
      </ul>

      {data.length === 0 ? (
        <p className="text-muted-foreground py-10 text-center text-sm">Tidak ada siswa pada filter ini.</p>
      ) : (
        <ChartContainer config={config} className="aspect-auto h-[290px] w-full" role="img" aria-label={`Grafik kolom KCPM dan akurasi ${data.length} siswa.`}>
          <ComposedChart data={[...data]} margin={{ top: 24, right: 12, left: -12, bottom: 8 }}>
            <defs>
              <linearGradient id="kolomCapai" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--sky-brand)" stopOpacity={0.95} />
                <stop offset="100%" stopColor="var(--brand)" stopOpacity={0.85} />
              </linearGradient>
              <linearGradient id="kolomBawah" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--warm)" stopOpacity={0.95} />
                <stop offset="100%" stopColor="var(--bintang)" stopOpacity={0.85} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 4" stroke="var(--border)" />
            <XAxis dataKey="nama" tickLine={false} axisLine={false} tickMargin={10} tick={{ fontSize: 12 }} />
            <YAxis yAxisId="kcpm" domain={[0, sumbu.batas]} ticks={sumbu.ticks} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
            <YAxis yAxisId="akurasi" orientation="right" domain={[0, 100]} tickFormatter={(v) => `${v}%`} tickLine={false} axisLine={false} width={42} tick={{ fontSize: 11 }} />
            <ChartTooltip
              cursor={{ fill: "var(--brand-soft)", opacity: 0.45 }}
              content={({ active, payload }) => {
                const d = payload?.[0]?.payload as TitikSiswa | undefined;
                if (!active || !d) return null;
                return (
                  <div className="bg-card border-border rounded-2xl border px-3.5 py-2.5 text-sm shadow-md">
                    <p className="font-heading text-ink font-bold">{d.nama}</p>
                    <p className="mt-1 tabular-nums">
                      <span className="text-brand-ink font-bold">{d.kcpm} KCPM</span> · <span className="font-semibold">{d.akurasi.toLocaleString("id-ID")}% akurasi</span>
                    </p>
                    {target !== null && (
                      <p className="text-muted-foreground text-xs">{d.status === "capai" ? `Melampaui target ${target}` : `${target - d.kcpm} kata lagi ke target ${target}`}</p>
                    )}
                    <p className="text-brand-ink mt-1 text-xs font-medium">Klik kolom untuk riwayat →</p>
                  </div>
                );
              }}
            />
            {target !== null && <ReferenceLine yAxisId="kcpm" y={target} stroke="var(--brand)" strokeWidth={2} strokeDasharray="6 4" ifOverflow="extendDomain" />}
            <Bar yAxisId="kcpm" dataKey="kcpm" maxBarSize={54} radius={[12, 12, 4, 4]} background={{ fill: "var(--secondary)", radius: 12 }} className="cursor-pointer" onClick={(d) => onPilih((d.payload as TitikSiswa).id)}>
              {data.map((d) => <Cell key={d.id} fill={d.status === "bawah" ? "url(#kolomBawah)" : "url(#kolomCapai)"} />)}
              <LabelList dataKey="kcpm" position="top" offset={8} className="fill-foreground text-xs font-bold tabular-nums" />
            </Bar>
            <Line yAxisId="akurasi" type="monotone" dataKey="akurasi" stroke="var(--bintang-tepi)" strokeWidth={2.5} dot={{ r: 5, fill: "var(--bintang)", stroke: "var(--card)", strokeWidth: 2 }} activeDot={{ r: 7, fill: "var(--bintang)", stroke: "var(--bintang-tepi)" }} />
          </ComposedChart>
        </ChartContainer>
      )}
    </div>
  );
}

interface GrafikTrenProps {
  data: readonly TitikTren[];
  sumbu: { batas: number; ticks: number[] };
  target: number | null;
}

function GrafikTren({ data, sumbu, target }: GrafikTrenProps) {
  if (data.length === 0) {
    return <p className="text-muted-foreground py-10 text-center text-sm">Belum ada data sesi untuk ditampilkan sebagai tren.</p>;
  }
  return (
    <div className="space-y-3">
      <ChartContainer config={config} className="aspect-auto h-[290px] w-full" role="img" aria-label={`Grafik tren rerata KCPM kelas pada ${data.length} tanggal asesmen.`}>
        <AreaChart data={[...data]} margin={{ top: 20, right: 16, left: -12, bottom: 8 }}>
          <defs>
            <linearGradient id="isiTren" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--brand)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--brand)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 4" stroke="var(--border)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} tick={{ fontSize: 12 }} />
          <YAxis domain={[0, sumbu.batas]} ticks={sumbu.ticks} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
          <ChartTooltip
            content={({ active, payload }) => {
              const d = payload?.[0]?.payload as TitikTren | undefined;
              if (!active || !d) return null;
              return (
                <div className="bg-card border-border rounded-2xl border px-3.5 py-2.5 text-sm shadow-md">
                  <p className="font-heading text-ink font-bold">{d.label}</p>
                  <p className="mt-0.5 tabular-nums">Rerata <span className="text-brand-ink font-bold">{d.rerataKcpm} KCPM</span> · {d.rerataAkurasi.toLocaleString("id-ID")}% akurasi</p>
                  <p className="text-muted-foreground text-xs tabular-nums">{d.jumlahSesi} sesi asesmen</p>
                </div>
              );
            }}
          />
          {target !== null && <ReferenceLine y={target} stroke="var(--warm)" strokeWidth={2} strokeDasharray="6 4" ifOverflow="extendDomain" />}
          <Area type="monotone" dataKey="rerataKcpm" stroke="var(--brand)" strokeWidth={3} fill="url(#isiTren)" dot={{ r: 5, fill: "var(--brand)", stroke: "var(--card)", strokeWidth: 2 }} activeDot={{ r: 7, fill: "var(--brand)", stroke: "var(--card)", strokeWidth: 2 }} />
        </AreaChart>
      </ChartContainer>
      {data.length === 1 && <p className="text-muted-foreground text-center text-xs">Kurva tren akan terbentuk otomatis setelah asesmen dilakukan pada lebih dari satu hari.</p>}
    </div>
  );
}

interface GrafikDistribusiProps {
  item: readonly ItemDistribusi[];
  totalSiswa: number;
  sudahDinilai: number;
  jmlCapai: number;
  jmlBawah: number;
  target: number | null;
}

function GrafikDistribusi({ item, totalSiswa, sudahDinilai, jmlCapai, jmlBawah, target }: GrafikDistribusiProps) {
  return (
    <div className="grid items-center gap-6 py-2 sm:grid-cols-[14rem_1fr]">
      <div className="relative mx-auto size-52">
        <ChartContainer config={config} className="size-full">
          <PieChart>
            <Pie data={[...item]} dataKey="nilai" nameKey="nama" innerRadius={58} outerRadius={86} paddingAngle={3} strokeWidth={0}>
              {item.map((entry) => <Cell key={entry.nama} fill={entry.warna} />)}
            </Pie>
            <ChartTooltip
              content={({ active, payload }) => {
                const entry = payload?.[0]?.payload as ItemDistribusi | undefined;
                if (!active || !entry) return null;
                return (
                  <div className="bg-card border-border rounded-xl border px-3 py-1.5 text-xs shadow-sm">
                    <span className="font-semibold">{entry.nama}:</span> <span className="tabular-nums">{entry.nilai} siswa</span>
                  </div>
                );
              }}
            />
          </PieChart>
        </ChartContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <p className="font-heading text-ink text-3xl font-bold tabular-nums">
            {totalSiswa > 0 && target !== null ? `${Math.round((jmlCapai / Math.max(1, jmlCapai + jmlBawah)) * 100)}%` : `${sudahDinilai}`}
          </p>
          <p className="text-muted-foreground text-[11px] font-medium">{target !== null ? "capai target" : "sudah dinilai"}</p>
        </div>
      </div>

      <ul className="space-y-3">
        {item.map((entry) => {
          const persen = totalSiswa > 0 ? Math.round((entry.nilai / totalSiswa) * 100) : 0;
          return (
            <li key={entry.nama} className="bg-secondary/60 flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
              <span className="flex items-center gap-2.5 text-sm font-semibold">
                <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: entry.warna }} aria-hidden="true" />
                {entry.nama}
              </span>
              <span className="text-sm font-bold tabular-nums">
                {entry.nilai} siswa <span className="text-muted-foreground font-normal">({persen}%)</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
