/** Ilustrasi buku tersenyum, digambar sendiri untuk LancarBaca. */
export function MaskotBuku({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
      <path d="M80 30C62 16 36 14 12 20v76c24-6 50-4 68 10z" fill="var(--brand)" />
      <path d="M80 30c18-14 44-16 68-10v76c-24-6-50-4-68 10z" fill="var(--brand)" />
      <path d="M80 28C64 15 42 12 20 16v70c22-4 44-1 60 12z" fill="#fff" />
      <path d="M80 28c16-13 38-16 60-12v70c-22-4-44-1-60 12z" fill="#fff" />
      <path d="M80 28v70" stroke="#e6e3e8" strokeWidth="3" />
      <circle cx="52" cy="48" r="6" fill="var(--ink)" />
      <circle cx="108" cy="48" r="6" fill="var(--ink)" />
      <circle cx="54" cy="46" r="2" fill="#fff" />
      <circle cx="110" cy="46" r="2" fill="#fff" />
      <ellipse cx="40" cy="62" rx="7" ry="4" fill="#fbc9ca" />
      <ellipse cx="120" cy="62" rx="7" ry="4" fill="#fbc9ca" />
      <path
        d="M62 62c8 13 28 13 36 0"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}
