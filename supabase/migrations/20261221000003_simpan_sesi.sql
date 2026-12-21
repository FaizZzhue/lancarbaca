-- LancarBaca: simpan sesi + detail kata dalam satu transaksi.
--
-- Hanya dipanggil oleh server (service role) dari POST /api/sesi setelah server:
--   1. memverifikasi guru yang login,
--   2. mengambil isi teks dari basis data,
--   3. menjajarkan ulang transkrip, menerapkan koreksi guru, dan menghitung ulang skor.
-- Fungsi ini memeriksa lagi bahwa siswa dan teks memang dapat diakses guru tersebut,
-- sehingga tidak ada jalur bagi klien untuk menyimpan skor buatan sendiri.

create function public.simpan_sesi(
  p_guru_id         uuid,
  p_siswa_id        uuid,
  p_teks_id         uuid,
  p_durasi_detik    numeric,
  p_kcpm            integer,
  p_akurasi         numeric,
  p_jumlah_benar    integer,
  p_jumlah_salah    integer,
  p_jumlah_terlewat integer,
  p_transkrip       text,
  p_detail          jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sesi_id uuid;
begin
  if not exists (
    select 1 from public.siswa s
    join public.kelas k on k.id = s.kelas_id
    where s.id = p_siswa_id and k.guru_id = p_guru_id
  ) then
    raise exception 'Siswa tidak ditemukan' using errcode = 'P0002';
  end if;

  if not exists (
    select 1 from public.teks_bacaan t
    where t.id = p_teks_id and (t.dibuat_oleh is null or t.dibuat_oleh = p_guru_id)
  ) then
    raise exception 'Teks tidak ditemukan' using errcode = 'P0002';
  end if;

  insert into public.sesi_asesmen (
    siswa_id, teks_id, durasi_detik, kcpm, akurasi,
    jumlah_benar, jumlah_salah, jumlah_terlewat, transkrip
  ) values (
    p_siswa_id, p_teks_id, p_durasi_detik, p_kcpm, p_akurasi,
    p_jumlah_benar, p_jumlah_salah, p_jumlah_terlewat, coalesce(p_transkrip, '')
  )
  returning id into v_sesi_id;

  insert into public.detail_kata (sesi_id, urutan, kata_acuan, kata_terbaca, label, dikoreksi_guru)
  select v_sesi_id, d.urutan, d.kata_acuan, d.kata_terbaca, d.label::public.label_kata, d.dikoreksi_guru
  from jsonb_to_recordset(p_detail) as d(
    urutan integer, kata_acuan text, kata_terbaca text, label text, dikoreksi_guru boolean
  );

  return v_sesi_id;
end;
$$;

revoke execute on function public.simpan_sesi from public, anon, authenticated;
grant execute on function public.simpan_sesi to service_role;
