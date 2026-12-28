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
