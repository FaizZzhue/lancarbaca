-- F12 Pojok Baca terbuka tanpa login: pengunjung hanya boleh membaca, dan hanya kolom katalog
-- (id admin penambah buku tidak ikut terbuka).
grant select (
  id, judul, penulis, jenjang_min, jenjang_maks, bahasa, sumber, tautan_baca, sampul_url,
  lisensi, deskripsi_singkat
) on public.koleksi_buku to anon;

create policy "buku: baca untuk umum" on public.koleksi_buku
  for select to anon using (true);

-- Sampul asli Let's Read (CC BY-NC / BY-NC-ND): ditampilkan utuh dari situsnya, dengan nama
-- penulis, ilustrator, dan lisensi. Buku yang sampulnya sudah diisi admin tidak diubah.
update public.koleksi_buku b
set sampul_url = v.sampul, penulis = b.penulis || ' · Ilustrasi: ' || v.ilustrator
from (values
  ('bola-tiwi', 'Ella Elviana', 'https://storage.googleapis.com/lets-read-asia/assets/images/82d77b52-f18c-4af3-82b9-85989512692c.jpg'),
  ('setelah-kami-pindah', 'Nita Febiani', 'https://storage.googleapis.com/lets-read-asia/assets/images/b58422bf-a795-460e-969e-71f7afbdf815.png'),
  ('mencari-emak', 'Nadine Meriel', 'https://storage.googleapis.com/lets-read-asia/assets/images/753a086c-3cfd-4c3c-8a27-738115933c0d.png'),
  ('kue-jadah-tujuh-warna', 'Deandra Marvela', 'https://storage.googleapis.com/lets-read-asia/assets/images/ab0ba2df-806c-448e-bb8c-1fc1b62a6dd6.png'),
  ('kapan-kapal-datang', 'Reggy K. Ramadhani', 'https://storage.googleapis.com/lets-read-asia/assets/images/6637613c-e7c8-4f83-bdef-cec376961d3b.png'),
  ('gara-gara-hujan', 'Dina Siti Aulia', 'https://storage.googleapis.com/lets-read-asia/assets/images/15c6cc22-cd52-46a6-8a07-54e19ff38858.png'),
  ('cacing-untuk-memancing', 'Naila Nabilatul Husna', 'https://storage.googleapis.com/lets-read-asia/assets/images/3b1aa54c-5ae7-4fd8-8b98-40c51c8a822e.png'),
  ('terumbu-karang-yang-memanas', 'Sakiusa Volavola', 'https://storage.googleapis.com/lets-read-asia/assets/images/5fcc6c4a-9a3a-48d6-b63e-729b66d7659f.jpg'),
  ('putri-lulantatibu', 'Amalia Dian', 'https://storage.googleapis.com/lets-read-asia/assets/images/2f20dd14-a79c-46db-b83c-b4f1b6d9934f.jpg'),
  ('enggang-yang-istimewa', 'Matahari Indonesia', 'https://storage.googleapis.com/lets-read-asia/assets/images/b3251cb8-38e1-4990-8a48-914ec2ff57c1.jpg'),
  ('kacamata-baru-jimmy', 'Makrao Faktaufon', 'https://storage.googleapis.com/lets-read-asia/assets/images/842b9555-c722-45d8-b423-de53aa7968c8.jpg')
) as v (id_sumber, ilustrator, sampul)
where b.sumber = 'lets_read' and b.id_sumber = v.id_sumber and b.sampul_url is null;
