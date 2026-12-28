-- F11 Laporan orang tua: tautan rahasia per siswa, dapat kedaluwarsa dan dicabut.
-- Hanya hash SHA-256 dari token yang disimpan. Halaman publik membaca lewat server
-- (service role); tidak ada akses untuk pengguna anonim.

create table public.tautan_ortu (
  id               uuid primary key default gen_random_uuid(),
  siswa_id         uuid not null references public.siswa (id) on delete cascade,
  token_hash       text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  dibuat_oleh      uuid not null default auth.uid() references public.guru (id) on delete cascade,
  kedaluwarsa_pada timestamptz not null default now() + interval '30 days',
  dicabut_pada     timestamptz,
  terakhir_dibuka  timestamptz,
  created_at       timestamptz not null default now(),
  check (kedaluwarsa_pada <= created_at + interval '90 days')
);
create index tautan_ortu_siswa_id_idx on public.tautan_ortu (siswa_id);
create index tautan_ortu_dibuat_oleh_idx on public.tautan_ortu (dibuat_oleh);
-- Paling banyak satu tautan yang belum dicabut per siswa.
create unique index tautan_ortu_satu_aktif_idx on public.tautan_ortu (siswa_id)
  where dicabut_pada is null;

alter table public.tautan_ortu enable row level security;

create policy "tautan: baca milik siswa sendiri" on public.tautan_ortu
  for select to authenticated
  using (exists (
    select 1 from public.siswa s join public.kelas k on k.id = s.kelas_id
    where s.id = tautan_ortu.siswa_id and k.guru_id = (select auth.uid())
  ));
create policy "tautan: tambah untuk siswa sendiri" on public.tautan_ortu
  for insert to authenticated
  with check (dibuat_oleh = (select auth.uid()) and exists (
    select 1 from public.siswa s join public.kelas k on k.id = s.kelas_id
    where s.id = tautan_ortu.siswa_id and k.guru_id = (select auth.uid())
  ));
create policy "tautan: cabut milik siswa sendiri" on public.tautan_ortu
  for update to authenticated
  using (exists (
    select 1 from public.siswa s join public.kelas k on k.id = s.kelas_id
    where s.id = tautan_ortu.siswa_id and k.guru_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.siswa s join public.kelas k on k.id = s.kelas_id
    where s.id = tautan_ortu.siswa_id and k.guru_id = (select auth.uid())
  ));

-- Izin per kolom: guru tidak membaca hash, dan hanya dapat mengubah dicabut_pada.
revoke all on public.tautan_ortu from anon, authenticated;
grant select (id, siswa_id, dibuat_oleh, kedaluwarsa_pada, dicabut_pada, terakhir_dibuka, created_at)
  on public.tautan_ortu to authenticated;
grant insert (siswa_id, token_hash, kedaluwarsa_pada) on public.tautan_ortu to authenticated;
grant update (dicabut_pada) on public.tautan_ortu to authenticated;

-- Buat tautan baru sekaligus mencabut yang lama dalam satu transaksi. Berjalan dengan hak
-- guru yang masuk (security invoker), sehingga RLS di atas tetap berlaku.
create function public.buat_tautan_ortu(p_siswa_id uuid, p_token_hash text, p_hari integer)
returns timestamptz
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_kedaluwarsa timestamptz := now() + make_interval(days => p_hari);
begin
  if p_hari is null or p_hari not in (7, 30, 90) then
    raise exception 'Masa berlaku tidak valid' using errcode = '22023';
  end if;
  update public.tautan_ortu set dicabut_pada = now()
    where siswa_id = p_siswa_id and dicabut_pada is null;
  insert into public.tautan_ortu (siswa_id, token_hash, kedaluwarsa_pada)
    values (p_siswa_id, p_token_hash, v_kedaluwarsa);
  return v_kedaluwarsa;
end;
$$;
revoke execute on function public.buat_tautan_ortu(uuid, text, integer) from public, anon;
grant execute on function public.buat_tautan_ortu(uuid, text, integer) to authenticated;
