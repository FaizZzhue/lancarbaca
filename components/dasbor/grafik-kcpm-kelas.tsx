"use client";

import { useRouter } from "next/navigation";
import { Bar, BarChart, Cell, ReferenceLine, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { sumbuKcpm, type BarisSiswa } from "@/lib/dasbor";

const config = {
  kcpm: { label: "KCPM" },
} satisfies ChartConfig;

const WARNA = { capai: "var(--target-capai)", bawah: "var(--target-bawah)" };
const TINGGI_BARIS = 34;

interface Titik {
  id: string;
  nama: string;
  kcpm: number;
  akurasi: number;
  status: BarisSiswa["status"];
}

/**
 * Batang horizontal KCPM sesi terakhir per siswa, terurut dari tertinggi, dengan garis
 * target putus-putus. Klik batang membuka riwayat siswa.
 */
export function GrafikKcpmKelas({ siswa, target }: { siswa: BarisSiswa[]; target: number | null }) {
  const router = useRouter();
  const data: Titik[] = siswa
    .filter((s) => s.sesiTerakhir)
    .map((s) => ({
      id: s.id,
      nama: s.nama_panggilan,
      kcpm: s.sesiTerakhir!.kcpm,
      akurasi: s.sesiTerakhir!.akurasi,
      status: s.status,
    }))
    .sort((a, b) => b.kcpm - a.kcpm);

  const maks = Math.max(target ?? 0, ...data.map((d) => d.kcpm));
  const sumbu = sumbuKcpm(maks);

  return (
    <div className="space-y-3">
      {target !== null && (
        <ul className="text-muted-foreground flex flex-wrap gap-x-5 gap-y-1 text-sm">
          <li className="flex items-center gap-1.5">
            <span className="bg-target-capai size-3 rounded-sm" aria-hidden="true" /> Mencapai
            target
          </li>
          <li className="flex items-center gap-1.5">
            <span className="bg-target-bawah size-3 rounded-sm" aria-hidden="true" /> Di bawah
            target
          </li>
          <li className="flex items-center gap-1.5">
            <span
              className="border-muted-foreground w-4 border-t-[1.5px] border-dashed"
              aria-hidden="true"
            />
            Target {target} KCPM
          </li>
        </ul>
      )}
      <ChartContainer
        config={config}
        className="aspect-auto w-full"
        style={{ height: data.length * TINGGI_BARIS + 40 }}
        role="img"
        aria-label={`Grafik KCPM terakhir ${data.length} siswa${target ? `, target ${target}` : ""}. Rincian ada di tabel siswa.`}
      >
        <BarChart data={data} layout="vertical" margin={{ left: 4, right: 24, top: 4, bottom: 4 }}>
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
            width={96}
            tickLine={false}
            axisLine={false}
            interval={0}
            tick={{ fontSize: 13 }}
          />
          <ChartTooltip
            cursor={{ fill: "var(--muted)", opacity: 0.6 }}
            content={({ active, payload }) => {
              const d = payload?.[0]?.payload as Titik | undefined;
              if (!active || !d) return null;
              return (
                <div className="bg-background rounded-lg border px-3 py-2 text-sm shadow-md">
                  <p className="font-semibold">{d.nama}</p>
                  <p>
                    <span className="font-semibold tabular-nums">{d.kcpm}</span> KCPM ·{" "}
                    {d.akurasi.toLocaleString("id-ID")}% akurasi
                  </p>
                  {target !== null && (
                    <p className="text-muted-foreground">
                      {d.status === "capai" ? "Mencapai target" : "Di bawah target"} {target}
                    </p>
                  )}
                  <p className="text-muted-foreground mt-1 text-xs">Klik untuk lihat riwayat</p>
                </div>
              );
            }}
          />
          <Bar
            dataKey="kcpm"
            barSize={18}
            radius={[0, 4, 4, 0]}
            className="cursor-pointer"
            onClick={(d) => router.push(`/siswa/${(d.payload as Titik).id}`)}
          >
            {data.map((d) => (
              <Cell key={d.id} fill={d.status === "bawah" ? WARNA.bawah : WARNA.capai} />
            ))}
          </Bar>
          {target !== null && (
            <ReferenceLine
              x={target}
              stroke="var(--muted-foreground)"
              strokeWidth={1.5}
              strokeDasharray="6 4"
              ifOverflow="extendDomain"
            />
          )}
        </BarChart>
      </ChartContainer>
    </div>
  );
}
