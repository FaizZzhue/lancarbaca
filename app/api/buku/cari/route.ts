import { NextResponse, type NextRequest } from "next/server";
import { petakanGoogleBooks, petakanOpenLibrary } from "@/lib/buku";
import { skemaCari } from "@/schemas/buku";
import { createClient } from "@/lib/supabase/server";

const galat = (status: number, pesan: string) => NextResponse.json({ galat: pesan }, { status });

/** Cari buku di Google Books atau Open Library. Khusus admin Pojok Baca; kunci API tetap di server. */
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  if (!supabase) return galat(503, "Basis data belum dikonfigurasi.");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return galat(401, "Sesi masuk sudah berakhir. Silakan masuk lagi.");
  const { data: guru } = await supabase
    .from("guru")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (!guru?.is_admin) return galat(403, "Hanya admin yang dapat mencari buku.");

  const parsed = skemaCari.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) return galat(400, parsed.error.issues[0].message);
  const { sumber, q } = parsed.data;

  let url: URL;
  const headers: Record<string, string> = {};
  if (sumber === "google_books") {
    const kunci = process.env.GOOGLE_BOOKS_API_KEY?.trim();
    if (!kunci) return galat(503, "Pencarian Google Books belum aktif: kunci API belum diisi.");
    url = new URL("https://www.googleapis.com/books/v1/volumes");
    url.search = new URLSearchParams({
      q,
      filter: "partial",
      printType: "books",
      maxResults: "12",
    }).toString();
    headers["X-Goog-Api-Key"] = kunci;
  } else {
    url = new URL("https://openlibrary.org/search.json");
    url.search = new URLSearchParams({
      q: `${q} ebook_access:public`,
      fields: "key,title,author_name,cover_i,language,ebook_access,ia",
      limit: "12",
    }).toString();
    const kontak = process.env.OPEN_LIBRARY_KONTAK?.trim();
    headers["User-Agent"] = kontak ? `LancarBaca (${kontak})` : "LancarBaca";
  }

  try {
    // Hasil yang sama disimpan sehari, agar tidak memanggil API berulang.
    const r = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(10_000),
      next: { revalidate: 86_400 },
    });
    if (!r.ok) throw new Error(`status ${r.status}`);
    const json: unknown = await r.json();
    const hasil = sumber === "google_books" ? petakanGoogleBooks(json) : petakanOpenLibrary(json);
    return NextResponse.json({ hasil });
  } catch (e) {
    console.error(`pencarian ${sumber} gagal:`, e instanceof Error ? e.message : e);
    return galat(502, "Situs sumber tidak menjawab. Coba lagi sebentar lagi.");
  }
}
