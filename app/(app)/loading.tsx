/** Kerangka selama data halaman diambil. */
export default function Memuat() {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8" aria-busy="true">
      <p role="status" className="sr-only">
        Memuat halaman…
      </p>
      <div aria-hidden="true" className="animate-pulse space-y-6 motion-reduce:animate-none">
        <div className="space-y-3">
          <div className="bg-muted h-8 w-56 rounded-md" />
          <div className="bg-muted h-4 w-72 max-w-full rounded-md" />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="bg-muted h-24 rounded-xl" />
          ))}
        </div>
        <div className="bg-muted h-72 rounded-xl" />
      </div>
    </main>
  );
}
