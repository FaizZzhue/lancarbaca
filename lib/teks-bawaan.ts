/**
 * Teks bacaan bawaan LancarBaca, ditulis asli (bukan salinan buku atau situs).
 * Sumber tunggal untuk migrasi seed (scripts/buat-seed-teks.ts) dan halaman /coba.
 *
 * Aturan (PRD §9): tanpa angka; 60–180 kata sesuai jenjang; ada kata panjang,
 * diftong (ai, au, oi), dan gugus konsonan (pr, tr, kl, str).
 * `id` tetap agar seed dapat dijalankan ulang tanpa duplikat.
 */
export interface TeksBawaan {
  id: string;
  judul: string;
  jenjang: number;
  latihan?: boolean;
  isi: string;
}

export const TEKS_BAWAAN: TeksBawaan[] = [
  {
    id: "b0a7e5a0-0000-4000-8000-000000000001",
    judul: "Latihan: Pagi di Taman",
    jenjang: 1,
    latihan: true,
    isi: `Pagi itu Dina bangun lebih awal. Ia membantu Ibu menyiram bunga di halaman.

Bunga mawar dan melati tumbuh subur. Seekor kupu-kupu hinggap di daun yang basah. Di pantai dekat rumah, angin bertiup sepoi.

Dina tersenyum senang. Ia berjanji akan merawat bunga setiap hari.`,
  },
  {
    id: "b0a7e5a0-0000-4000-8000-000000000002",
    judul: "Latihan: Layang-Layang Raka",
    jenjang: 2,
    latihan: true,
    isi: `Raka suka bermain layang-layang di lapangan. Sore itu angin bertiup kencang. Layang-layang merah itu terbang tinggi sekali.

Tiba-tiba benangnya putus. Layang-layang melayang jauh ke arah sungai. Raka berlari mengejar sambil berteriak memanggil kakaknya.

Kakak datang membawa galah bambu. Mereka berhasil mengambil layang-layang dari dahan pohon. Raka tertawa lega, lalu mereka pulang bersama sebelum matahari terbenam.`,
  },
  {
    id: "b0a7e5a0-0000-4000-8000-000000000003",
    judul: "Manis Hilang",
    jenjang: 1,
    isi: `Nina punya kucing belang bernama Manis. Manis suka tidur santai di kursi dekat jendela.

Pagi ini Manis tidak ada di kursi. Nina mencari ke dapur dan ke kamar. Manis tetap tidak ada.

Lalu Nina mendengar suara pelan dari kebun. Ternyata Manis sedang bermain bola benang. Bola itu tersangkut di pagar bambu.

Nina tertawa. Ia mengambil bola itu, lalu memeluk Manis erat-erat. Kakak Putri ikut tersenyum melihat mereka.`,
  },
  {
    id: "b0a7e5a0-0000-4000-8000-000000000004",
    judul: "Ke Pasar Bersama Nenek",
    jenjang: 2,
    isi: `Hari Minggu, Bayu ikut Nenek ke pasar. Pasar itu ramai sekali. Ada penjual sayur, buah, dan ikan. Sebuah truk sayur berhenti di depan pasar.

Nenek membeli tomat, wortel, dan kangkung. Bayu membawa keranjang dengan hati-hati. Di ujung pasar ada penjual kue putu. Asapnya mengepul dan baunya harum.

Nenek membelikan Bayu dua potong kue. Bayu mengucapkan terima kasih. Dalam perjalanan pulang, jalan masih licin karena hujan semalam. Nenek berpesan agar Bayu berjalan pelan.

Sampai di rumah, Bayu membantu Nenek merapikan belanjaan. Ia senang bisa belajar memilih sayur yang segar.`,
  },
  {
    id: "b0a7e5a0-0000-4000-8000-000000000005",
    judul: "Liburan di Pulau Kecil",
    jenjang: 3,
    isi: `Saat libur sekolah, Sinta dan keluarganya berlibur ke sebuah pulau kecil. Mereka naik perahu motor dari pelabuhan. Ombak bergoyang pelan, dan angin laut terasa sejuk.

Di pulau itu ada pantai berpasir putih. Airnya sangat jernih sehingga ikan kecil terlihat berenang di dekat karang. Ayah mengajak Sinta mengumpulkan kerang yang cantik. Adik membangun istana pasir dengan sekop plastik.

Sore harinya, mereka duduk santai di bawah pohon kelapa. Seorang nelayan bercerita tentang penyu yang bertelur di pantai itu. Penyu adalah hewan langka, jadi telurnya harus dijaga.

Sinta berjanji akan menjaga kebersihan pantai. Ia memungut sampah plastik yang terbawa ombak, lalu membuangnya ke tempat sampah.`,
  },
  {
    id: "b0a7e5a0-0000-4000-8000-000000000006",
    judul: "Lampu Surya untuk Desa",
    jenjang: 4,
    isi: `Desa Sukamaju dulu sering gelap pada malam hari. Jaringan listrik dari kota belum sampai ke sana. Anak-anak belajar memakai lampu minyak yang asapnya membuat mata perih.

Suatu hari, sekelompok mahasiswa datang ke desa itu. Mereka memasang panel surya di atap balai desa dan klinik. Panel itu menangkap cahaya matahari pada siang hari, lalu menyimpannya di dalam baterai.

Ketika malam tiba, lampu di balai desa menyala terang. Warga berkumpul dengan gembira. Pak Kepala Desa mengucapkan terima kasih kepada para mahasiswa.

Kini anak-anak belajar bersama di balai desa setiap malam. Mereka bisa membaca dengan nyaman tanpa asap. Dimas, murid kelas empat, bercita-cita menjadi insinyur. Ia ingin membuat program listrik tenaga surya untuk desa lain yang masih gelap.`,
  },
  {
    id: "b0a7e5a0-0000-4000-8000-000000000007",
    judul: "Bank Sampah Sekolah Kami",
    jenjang: 5,
    isi: `Halaman sekolah kami dulu sering kotor. Bungkus makanan dan botol plastik berserakan setelah jam istirahat. Bu Ratna, wali kelas kami, mengajak kami mencari jalan keluar.

Kami lalu membentuk kelompok bank sampah. Setiap kelas mengumpulkan sampah kertas dan plastik secara terpisah. Sampah itu ditimbang setiap hari Jumat, lalu dicatat di buku tabungan. Sampah yang terkumpul dijual kepada pengepul. Uangnya dipakai untuk membeli bibit tanaman dan buku cerita.

Sampah organik, seperti daun kering dan sisa buah, kami olah menjadi kompos. Kami belajar tentang siklus daur ulang dari guru. Kompos itu menyuburkan kebun sekolah. Kini kebun kami ditumbuhi cabai, tomat, dan stroberi.

Kepala sekolah memberi penghargaan kepada kelas yang paling rajin menabung sampah. Kelas kami pernah meraih juara pertama. Itu adalah prestasi yang membanggakan.

Yang paling penting, halaman sekolah sekarang bersih dan sejuk. Kami menyadari bahwa sampah bisa bermanfaat jika diolah dengan cara yang tepat.`,
  },
  {
    id: "b0a7e5a0-0000-4000-8000-000000000008",
    judul: "Penjaga Hutan Bakau",
    jenjang: 6,
    isi: `Di pesisir utara pulau kami terbentang hutan bakau yang luas. Akar pohon bakau mencuat dari lumpur seperti kaki-kaki yang kokoh. Akar itu menahan ombak sehingga tanah di tepi pantai tidak terkikis.

Kakek Hamid sudah puluhan tahun menjaga hutan itu. Setiap pagi ia menyusuri jalan setapak dari papan kayu sambil memeriksa bibit yang baru ditanam. Menurutnya, hutan bakau adalah rumah bagi kepiting, udang, ikan kecil, dan berbagai jenis burung. Hutan itu juga membantu meredam dampak perubahan iklim.

Beberapa tahun lalu, sebagian hutan ditebang untuk dijadikan tambak. Akibatnya, air laut masuk ke kampung ketika pasang tinggi. Warga pun menyadari kesalahan mereka.

Kakek Hamid lalu mengajak pelajar dan warga menanam kembali bibit bakau. Mereka menyusun strategi agar bibit tidak hanyut terbawa arus. Bibit diikat pada tiang bambu dan dirawat secara bergantian. Proyek itu berjalan selama berbulan-bulan.

Kini hutan bakau kembali hijau. Wisatawan datang untuk belajar tentang lingkungan pesisir. Kakek Hamid tersenyum puas. Ia berharap generasi muda mau meneruskan perjuangannya menjaga pantai dari kerusakan.`,
  },
];
