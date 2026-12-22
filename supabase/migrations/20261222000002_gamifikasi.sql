-- F10 Gamifikasi: pengaturan per kelas. Bintang dan lencana dihitung dari sesi_asesmen, tidak disimpan.
alter table public.kelas
  add column target_bintang integer check (target_bintang between 1 and 2000),
  add column layar_perayaan boolean not null default true;

comment on column public.kelas.target_bintang is
  'Target bintang bersama per bulan. Null berarti 3 bintang x jumlah siswa.';
comment on column public.kelas.layar_perayaan is
  'Tampilkan layar perayaan untuk siswa setelah hasil sesi disimpan.';
