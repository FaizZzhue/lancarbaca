-- LancarBaca: skema inti
-- Guru = pengguna Supabase Auth. Siswa tidak punya akun; hanya nama panggilan + nomor absen.

create type public.label_kata as enum ('benar', 'salah', 'terlewat', 'belum_dibaca');

-- Profil guru, 1:1 dengan auth.users ------------------------------------------
create table public.guru (
  id         uuid primary key references auth.users (id) on delete cascade,
  nama       text not null check (char_length(nama) between 1 and 100),
  sekolah    text check (char_length(sekolah) <= 150),
  created_at timestamptz not null default now()
);

-- Kelas ------------------------------------------------------------------------
create table public.kelas (
  id          uuid primary key default gen_random_uuid(),
  guru_id     uuid not null default auth.uid() references public.guru (id) on delete cascade,
  nama_kelas  text not null check (char_length(nama_kelas) between 1 and 60),
  jenjang     smallint not null check (jenjang between 1 and 6),
  target_kcpm integer check (target_kcpm between 1 and 300),
  is_demo     boolean not null default false,
  created_at  timestamptz not null default now()
);
create index kelas_guru_id_idx on public.kelas (guru_id);

comment on column public.kelas.target_kcpm is
  'Acuan awal kelas 2=66, 3=81, 4=122 dari Kusumaningtyas dkk. (2025); bukan norma nasional.';

-- Siswa ------------------------------------------------------------------------
create table public.siswa (
  id             uuid primary key default gen_random_uuid(),
  kelas_id       uuid not null references public.kelas (id) on delete cascade,
  nama_panggilan text not null check (char_length(nama_panggilan) between 1 and 60),
  nomor_absen    smallint check (nomor_absen between 1 and 99),
  created_at     timestamptz not null default now(),
  unique (kelas_id, nomor_absen)
);
create index siswa_kelas_id_idx on public.siswa (kelas_id);

-- Bank teks bacaan (dibuat_oleh null = teks bawaan) ------------------------------
create table public.teks_bacaan (
  id          uuid primary key default gen_random_uuid(),
  judul       text not null check (char_length(judul) between 1 and 120),
  jenjang     smallint not null check (jenjang between 1 and 6),
  isi         text not null check (char_length(isi) between 1 and 5000),
  jumlah_kata integer not null check (jumlah_kata between 1 and 1000),
  dibuat_oleh uuid default auth.uid() references public.guru (id) on delete cascade,
  created_at  timestamptz not null default now()
);
create index teks_bacaan_dibuat_oleh_idx on public.teks_bacaan (dibuat_oleh);
create index teks_bacaan_jenjang_idx on public.teks_bacaan (jenjang);

-- Sesi asesmen -----------------------------------------------------------------
create table public.sesi_asesmen (
  id              uuid primary key default gen_random_uuid(),
  siswa_id        uuid not null references public.siswa (id) on delete cascade,
  teks_id         uuid references public.teks_bacaan (id) on delete set null,
  tanggal         timestamptz not null default now(),
  durasi_detik    numeric(5, 2) not null check (durasi_detik > 0 and durasi_detik <= 60),
  kcpm            integer not null check (kcpm >= 0),
  akurasi         numeric(4, 1) not null check (akurasi between 0 and 100),
  jumlah_benar    integer not null check (jumlah_benar >= 0),
  jumlah_salah    integer not null check (jumlah_salah >= 0),
  jumlah_terlewat integer not null check (jumlah_terlewat >= 0),
  transkrip       text not null default ''
);
create index sesi_asesmen_siswa_tanggal_idx on public.sesi_asesmen (siswa_id, tanggal desc);
create index sesi_asesmen_teks_id_idx on public.sesi_asesmen (teks_id);

-- Detail per kata --------------------------------------------------------------
create table public.detail_kata (
  id             uuid primary key default gen_random_uuid(),
  sesi_id        uuid not null references public.sesi_asesmen (id) on delete cascade,
  urutan         integer not null check (urutan >= 0),
  kata_acuan     text not null,
  kata_terbaca   text,
  label          public.label_kata not null,
  dikoreksi_guru boolean not null default false,
  unique (sesi_id, urutan)
);

-- Profil guru dibuat otomatis saat mendaftar -----------------------------------
create function public.buat_profil_guru()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.guru (id, nama, sekolah)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nama'), ''), split_part(new.email, '@', 1)),
    nullif(trim(new.raw_user_meta_data ->> 'sekolah'), '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.buat_profil_guru();
