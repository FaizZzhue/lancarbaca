import { NextResponse } from "next/server";
import { buatCsvRekap, namaFileRekap } from "@/lib/ekspor";
import { buatExcelRekap, namaFileExcelRekap } from "@/lib/ekspor-excel";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Unduh rekap kelas sebagai Excel (.xlsx) terformat dengan logo LancarBaca, atau CSV bila ?format=csv. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id))
    return NextResponse.json({ galat: "Kelas tidak ditemukan." }, { status: 404 });

  const supabase = await createClient();
  if (!supabase) return NextResponse.json({ galat: "Basis data belum diatur." }, { status: 503 });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ galat: "Silakan masuk terlebih dahulu." }, { status: 401 });

  const [{ data: guru }, { data: kelas }] = await Promise.all([
    supabase.from("guru").select("nama, sekolah").eq("id", user.id).maybeSingle(),
    supabase
      .from("kelas")
      .select("nama_kelas, jenjang, target_kcpm")
      .eq("id", id)
      .maybeSingle(),
  ]);
  if (!kelas) return NextResponse.json({ galat: "Kelas tidak ditemukan." }, { status: 404 });

  const [{ data: siswa, error: e1 }, { data: sesi, error: e2 }] = await Promise.all([
    supabase
      .from("siswa")
      .select("id, nama_panggilan, nomor_absen")
      .eq("kelas_id", id)
      .order("nomor_absen", { nullsFirst: false })
      .order("nama_panggilan"),
    supabase
      .from("sesi_asesmen")
      .select("id, siswa_id, tanggal, kcpm, akurasi, teks:teks_id ( judul ), siswa!inner(kelas_id)")
      .eq("siswa.kelas_id", id),
  ]);
  if (e1 || e2) return NextResponse.json({ galat: "Gagal menyiapkan rekap." }, { status: 500 });

  const infoKelas = {
    ...kelas,
    sekolah: guru?.sekolah ?? null,
    namaGuru: guru?.nama ?? null,
  };
  const daftarSesi = (sesi ?? []).map((s) => ({
    id: s.id,
    siswa_id: s.siswa_id,
    tanggal: s.tanggal,
    kcpm: s.kcpm,
    akurasi: s.akurasi,
    judulTeks: (s.teks as unknown as { judul: string } | null)?.judul ?? null,
  }));

  const format = new URL(req.url).searchParams.get("format");
  if (format === "csv") {
    const csv = buatCsvRekap(infoKelas, siswa ?? [], daftarSesi);
    const nama = namaFileRekap(kelas.nama_kelas);
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${nama}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const excelBuffer = await buatExcelRekap(infoKelas, siswa ?? [], daftarSesi);
  const namaExcel = namaFileExcelRekap(kelas.nama_kelas);
  return new Response(new Uint8Array(excelBuffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${namaExcel}"`,
      "Cache-Control": "no-store",
    },
  });
}
