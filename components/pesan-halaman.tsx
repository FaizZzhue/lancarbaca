/** Pesan satu layar untuk halaman 404 dan galat. */
export function PesanHalaman({
  kode,
  judul,
  isi,
  children,
}: {
  kode?: string;
  judul: string;
  isi: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-[70dvh] w-full max-w-xl flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      {kode && <p className="font-heading text-brand text-6xl font-extrabold">{kode}</p>}
      <h1 className="font-heading text-2xl font-bold text-balance sm:text-3xl">{judul}</h1>
      <p className="text-muted-foreground text-pretty">{isi}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">{children}</div>
    </main>
  );
}
