import { z } from "zod";
import { LABEL_KOREKSI, TRANSKRIP_MAKS } from "@/constants/scoring";

export const skemaSimpanSesi = z.object({
  siswaId: z.uuid(),
  teksId: z.uuid(),
  transkrip: z.string().max(TRANSKRIP_MAKS),
  durasiDetik: z.number().finite().positive(),
  koreksi: z
    .array(z.object({ urutan: z.number().int().min(0), label: z.enum(LABEL_KOREKSI) }))
    .max(1000)
    .default([]),
});

export type PermintaanSimpanSesi = z.infer<typeof skemaSimpanSesi>;
