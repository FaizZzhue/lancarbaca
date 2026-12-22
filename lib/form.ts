/** Status yang dikembalikan aksi server ke form (useActionState). */
export interface StatusForm {
  /** Aksi berhasil; form boleh ditutup/dikosongkan. Berubah tiap kali agar efek terpicu. */
  ok?: number;
  galat?: string;
  /** Langkah lanjutan yang ditawarkan di bawah pesan galat. */
  tautan?: { href: string; label: string };
  galatKolom?: Record<string, string>;
  info?: string;
  /** Nilai yang diketik pengguna, dikembalikan agar form tidak kosong setelah galat. */
  nilai?: Record<string, string>;
}

/**
 * Pengendali onSubmit yang menjalankan aksi tanpa reset otomatis React 19
 * (yang juga mengosongkan kolom terkendali saat aksi gagal validasi).
 */
export function kirimTanpaReset(
  aksi: (fd: FormData) => void,
  mulai: (fn: () => void) => void,
): React.FormEventHandler<HTMLFormElement> {
  return (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    mulai(() => aksi(fd));
  };
}
