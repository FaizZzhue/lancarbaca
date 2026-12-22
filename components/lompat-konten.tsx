/** Tautan pertama bagi pengguna keyboard; hanya terlihat saat mendapat fokus. */
export function LompatKonten() {
  return (
    <a
      href="#konten"
      className="bg-ink sr-only z-50 rounded-md font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2"
    >
      Lompat ke konten
    </a>
  );
}
