"use client";

import { useRouter } from "next/navigation";
import { CartesianGrid, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { sumbuKcpm } from "@/lib/dasbor";
import type { RingkasanRiwayat } from "@/types/dasbor";

const config = { nilai: { label: "Nilai" } } satisfies ChartConfig;

const fmtPendek = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Jakarta",
});
const fmtPanjang = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

type Sesi = RingkasanRiwayat["sesi"][number];
interface Titik extends Sesi {
  i: number;
}

/**
 * Grafik garis satu ukuran (KCPM atau akurasi) per sesi. KCPM dan akurasi berbeda skala,
 * jadi masing-masing digambar di grafiknya sendiri, bukan dua sumbu Y.
 */
export function GrafikRiwayat({
  sesi,
  ukuran,
  target,
  bacaSaja = false,
}: {
  sesi: Sesi[];
  ukuran: "kcpm" | "akurasi";
  target?: number | null;
  /** Untuk laporan orang tua: tanpa tautan ke hasil sesi dan tanpa judul teks. */
  bacaSaja?: boolean;
}) {
  const router = useRouter();
  const data: Titik[] = sesi.map((s, i) => ({ ...s, i }));
  const persen = ukuran === "akurasi";
  const maks = Math.max(target ?? 0, ...data.map((d) => d.kcpm));
  const sumbu = sumbuKcpm(maks, 1.15);
  const domainY: [number, number] = persen ? [0, 100] : [0, sumbu.batas];
  const nama = persen ? "Akurasi" : "KCPM";

  return (
    <ChartContainer
      config={config}
      className="aspect-auto h-56 w-full"
      role="img"
      aria-label={`Grafik ${nama} ${data.length} sesi. ${bacaSaja ? `Nilai: ${data.map((d) => d[ukuran]).join(", ")}.` : "Rincian ada di tabel sesi."}`}
    >
      <LineChart
        data={data}
        margin={{ left: 0, right: 16, top: 12, bottom: 4 }}
        onClick={(s) => {
          const d = data[Number(s?.activeTooltipIndex)];
          if (d && !bacaSaja) router.push(`/sesi/${d.id}/hasil`);
        }}
        className={bacaSaja ? undefined : "cursor-pointer"}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="i"
          type="category"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(i: number) => fmtPendek.format(new Date(data[i].tanggal))}
          padding={{ left: 16, right: 16 }}
        />
        <YAxis
          domain={domainY}
          tickLine={false}
          axisLine={false}
          width={40}
          tickFormatter={(v: number) => (persen ? `${v}%` : String(v))}
          ticks={persen ? [0, 25, 50, 75, 100] : sumbu.ticks}
        />
        <ChartTooltip
          cursor={{ stroke: "var(--border)" }}
          content={({ active, payload }) => {
            const d = payload?.[0]?.payload as Titik | undefined;
            if (!active || !d) return null;
            return (
              <div className="bg-background max-w-60 rounded-lg border px-3 py-2 text-sm shadow-md">
                <p className="text-muted-foreground text-xs">
                  {fmtPanjang.format(new Date(d.tanggal))}
                </p>
                {!bacaSaja && <p className="font-medium">{d.judulTeks ?? "Teks sudah dihapus"}</p>}
                <p className="tabular-nums">
                  <span className="font-semibold">{d.kcpm}</span> KCPM ·{" "}
                  {d.akurasi.toLocaleString("id-ID")}% akurasi
                </p>
                {!bacaSaja && (
                  <p className="text-muted-foreground mt-1 text-xs">Klik untuk lihat hasil</p>
                )}
              </div>
            );
          }}
        />
        {!persen && target != null && (
          <ReferenceLine
            y={target}
            stroke="var(--muted-foreground)"
            strokeWidth={1.5}
            strokeDasharray="6 4"
            label={{
              value: `Target ${target}`,
              // Di sisi garis yang kosong, supaya tidak menimpa titik pertama.
              position: data[0].kcpm < target ? "insideBottomLeft" : "insideTopLeft",
              fill: "var(--muted-foreground)",
              fontSize: 12,
            }}
          />
        )}
        <Line
          dataKey={ukuran}
          type="linear"
          stroke="var(--target-capai)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          dot={{ r: 4, fill: "var(--target-capai)", stroke: "var(--background)", strokeWidth: 2 }}
          activeDot={{
            r: 6,
            fill: "var(--target-capai)",
            stroke: "var(--background)",
            strokeWidth: 2,
          }}
          isAnimationActive={false}
        />
      </LineChart>
    </ChartContainer>
  );
}
