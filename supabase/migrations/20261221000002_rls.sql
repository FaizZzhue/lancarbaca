-- LancarBaca: Row Level Security
-- Prinsip: setiap guru hanya dapat mengakses data yang berinduk pada kelas miliknya.
-- Teks bawaan (dibuat_oleh null) dapat dibaca semua guru; teks sendiri hanya dikelola pembuatnya.
-- Sesi & detail kata TIDAK dapat ditulis langsung oleh klien: penyimpanan hanya lewat
-- server (POST /api/sesi) yang menghitung ulang skor lalu memanggil public.simpan_sesi.

alter table public.guru         enable row level security;
alter table public.kelas        enable row level security;
alter table public.siswa        enable row level security;
alter table public.teks_bacaan  enable row level security;
alter table public.sesi_asesmen enable row level security;
alter table public.detail_kata  enable row level security;

-- guru -------------------------------------------------------------------------
create policy "guru: baca profil sendiri" on public.guru
  for select to authenticated using (id = (select auth.uid()));
create policy "guru: ubah profil sendiri" on public.guru
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- kelas ------------------------------------------------------------------------
create policy "kelas: baca milik sendiri" on public.kelas
  for select to authenticated using (guru_id = (select auth.uid()));
create policy "kelas: tambah milik sendiri" on public.kelas
  for insert to authenticated with check (guru_id = (select auth.uid()));
create policy "kelas: ubah milik sendiri" on public.kelas
  for update to authenticated
  using (guru_id = (select auth.uid())) with check (guru_id = (select auth.uid()));
create policy "kelas: hapus milik sendiri" on public.kelas
  for delete to authenticated using (guru_id = (select auth.uid()));

-- siswa ------------------------------------------------------------------------
create policy "siswa: kelola di kelas sendiri" on public.siswa
  for all to authenticated
  using (exists (
    select 1 from public.kelas k
    where k.id = siswa.kelas_id and k.guru_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.kelas k
    where k.id = siswa.kelas_id and k.guru_id = (select auth.uid())
  ));

-- teks_bacaan ------------------------------------------------------------------
create policy "teks: baca bawaan dan milik sendiri" on public.teks_bacaan
  for select to authenticated
  using (dibuat_oleh is null or dibuat_oleh = (select auth.uid()));
create policy "teks: tambah milik sendiri" on public.teks_bacaan
  for insert to authenticated with check (dibuat_oleh = (select auth.uid()));
create policy "teks: ubah milik sendiri" on public.teks_bacaan
  for update to authenticated
  using (dibuat_oleh = (select auth.uid())) with check (dibuat_oleh = (select auth.uid()));
create policy "teks: hapus milik sendiri" on public.teks_bacaan
  for delete to authenticated using (dibuat_oleh = (select auth.uid()));

-- sesi_asesmen: baca & hapus saja (tulis lewat server) ---------------------------
create policy "sesi: baca milik siswa sendiri" on public.sesi_asesmen
  for select to authenticated
  using (exists (
    select 1 from public.siswa s
    join public.kelas k on k.id = s.kelas_id
    where s.id = sesi_asesmen.siswa_id and k.guru_id = (select auth.uid())
  ));
create policy "sesi: hapus milik siswa sendiri" on public.sesi_asesmen
  for delete to authenticated
  using (exists (
    select 1 from public.siswa s
    join public.kelas k on k.id = s.kelas_id
    where s.id = sesi_asesmen.siswa_id and k.guru_id = (select auth.uid())
  ));

-- detail_kata: baca saja (tulis lewat server) -----------------------------------
create policy "detail: baca milik sesi sendiri" on public.detail_kata
  for select to authenticated
  using (exists (
    select 1 from public.sesi_asesmen se
    join public.siswa s on s.id = se.siswa_id
    join public.kelas k on k.id = s.kelas_id
    where se.id = detail_kata.sesi_id and k.guru_id = (select auth.uid())
  ));

-- Tanpa akses untuk pengguna anonim ---------------------------------------------
revoke all on public.guru, public.kelas, public.siswa, public.teks_bacaan,
  public.sesi_asesmen, public.detail_kata from anon;
