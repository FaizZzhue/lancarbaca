-- Hapus awalan "Latihan: " pada judul teks bawaan agar konsisten dengan status asesmen resmi.
update public.teks_bacaan
set judul = regexp_replace(judul, '^Latihan:\s*', '')
where dibuat_oleh is null and judul like 'Latihan:%';
