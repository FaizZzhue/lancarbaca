-- F12 Pojok Baca: katalog buku anak yang menaut ke situs sumber. Isi buku tidak disimpan.

-- 1. Batasi kolom profil yang boleh diubah guru SEBELUM is_admin ada, supaya guru tidak
--    dapat menjadikan dirinya admin. is_admin hanya diubah lewat SQL atau service role.
revoke update on public.guru from anon, authenticated;
grant update (nama, sekolah) on public.guru to authenticated;

alter table public.guru add column is_admin boolean not null default false;
comment on column public.guru.is_admin is
  'Boleh mengelola Pojok Baca. Hanya dapat diubah lewat SQL atau service role.';

-- 2. Koleksi buku ----------------------------------------------------------------
create type public.sumber_buku as enum ('google_books', 'open_library', 'lets_read');

create table public.koleksi_buku (
  id                uuid primary key default gen_random_uuid(),
  judul             text not null check (char_length(judul) between 1 and 200),
  penulis           text check (char_length(penulis) <= 200),
  jenjang_min       smallint not null check (jenjang_min between 1 and 6),
  jenjang_maks      smallint not null check (jenjang_maks between 1 and 6),
  bahasa            text not null default 'Indonesia' check (char_length(bahasa) between 1 and 40),
  sumber            public.sumber_buku not null,
  id_sumber         text check (char_length(id_sumber) between 1 and 200),
  tautan_baca       text not null check (tautan_baca ~ '^https://' and char_length(tautan_baca) <= 500),
  sampul_url        text check (sampul_url ~ '^https://' and char_length(sampul_url) <= 500),
  lisensi           text check (char_length(lisensi) <= 100),
  deskripsi_singkat text check (char_length(deskripsi_singkat) <= 500),
  ditambahkan_oleh  uuid default auth.uid() references public.guru (id) on delete set null,
  created_at        timestamptz not null default now(),
  check (jenjang_min <= jenjang_maks),
  unique (sumber, id_sumber)
);
create index koleksi_buku_ditambahkan_oleh_idx on public.koleksi_buku (ditambahkan_oleh);

alter table public.koleksi_buku enable row level security;
revoke all on public.koleksi_buku from anon;

create policy "buku: baca untuk semua guru" on public.koleksi_buku
  for select to authenticated using (true);
create policy "buku: admin menambah" on public.koleksi_buku
  for insert to authenticated
  with check (
    ditambahkan_oleh = (select auth.uid())
    and exists (select 1 from public.guru g where g.id = (select auth.uid()) and g.is_admin)
  );
create policy "buku: admin mengubah" on public.koleksi_buku
  for update to authenticated
  using (exists (select 1 from public.guru g where g.id = (select auth.uid()) and g.is_admin))
  with check (exists (select 1 from public.guru g where g.id = (select auth.uid()) and g.is_admin));
create policy "buku: admin menghapus" on public.koleksi_buku
  for delete to authenticated
  using (exists (select 1 from public.guru g where g.id = (select auth.uid()) and g.is_admin));
