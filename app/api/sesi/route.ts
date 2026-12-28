import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { GalatSimpan, siapkanSimpan } from "@/lib/sesi-simpan";
import { skemaSimpanSesi } from "@/schemas/sesi";
import { createAdminClient, createClient } from "@/lib/supabase/server";

const galat = (status: number, pesan: string) => NextResponse.json({ galat: pesan }, { status });

/**
 * Simpan satu sesi asesmen. Klien mengirim transkrip, durasi, dan koreksi guru; server
 * mengambil teks dari basis data, menghitung ulang skor, lalu memanggil simpan_sesi.
 */
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  if (!supabase) return galat(503, "Basis data belum dikonfigurasi.");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return galat(401, "Sesi masuk sudah berakhir. Silakan masuk lagi.");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return galat(400, "Format permintaan tidak valid.");
  }
  const parsed = skemaSimpanSesi.safeParse(body);
  if (!parsed.success) return galat(400, "Data sesi tidak lengkap atau tidak valid.");
  const req = parsed.data;

  // Dibaca sebagai guru (RLS): hanya teks bawaan/miliknya dan siswa di kelasnya yang terlihat.
  const [teksRes, siswaRes] = await Promise.all([
    supabase.from("teks_bacaan").select("isi").eq("id", req.teksId).maybeSingle(),
    supabase.from("siswa").select("id").eq("id", req.siswaId).maybeSingle(),
  ]);
  if (teksRes.error || siswaRes.error) return galat(500, "Gagal membaca data. Coba lagi.");
  if (!teksRes.data) return galat(404, "Teks bacaan tidak ditemukan.");
  if (!siswaRes.data) return galat(404, "Siswa tidak ditemukan.");

  let param;
  try {
    param = siapkanSimpan(teksRes.data.isi, req);
  } catch (e) {
    if (e instanceof GalatSimpan) return galat(422, e.message);
    throw e;
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return galat(503, "Penyimpanan belum dikonfigurasi di server (kunci rahasia Supabase).");
  }
  const { data: id, error } = await admin.rpc("simpan_sesi", {
    p_guru_id: user.id,
    p_siswa_id: req.siswaId,
    p_teks_id: req.teksId,
    ...param,
  });
  if (error) {
    console.error("simpan_sesi gagal:", error.message);
    return galat(500, "Gagal menyimpan hasil. Coba lagi.");
  }
  revalidatePath("/asesmen");
  revalidatePath("/sesi/baru");
  revalidatePath("/dasbor");
  revalidatePath("/kelas");
  return NextResponse.json({ id }, { status: 201 });
}
