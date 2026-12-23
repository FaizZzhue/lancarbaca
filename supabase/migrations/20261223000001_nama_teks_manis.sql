-- Uji dengan siswa: pengenalan suara mendengar nama "Momo" sebagai "Mama", sehingga bacaan yang
-- benar dinilai salah. Diganti nama yang umum dalam bahasa Indonesia; jumlah kata tetap 67.
update public.teks_bacaan
set judul = replace(judul, 'Momo', 'Manis'), isi = replace(isi, 'Momo', 'Manis')
where id = 'b0a7e5a0-0000-4000-8000-000000000003' and dibuat_oleh is null;
