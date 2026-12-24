import type { BounceCardItem } from "@/components/reactbits/bounce-cards";
import type { NadaCerita } from "@/lib/ilustrasi-cerita";
import type { Label } from "@/lib/scoring";

export interface PosPetualangan {
  id: "pilih" | "baca" | "bintang" | "latihan-suara";
  nomor: number;
  judul: string;
  ringkas: string;
  deskripsi: string;
  ilustrasi: string;
  alt: string;
  badge: string;
  latar: string;
  teks: string;
}

export const POS_PETUALANGAN: readonly PosPetualangan[] = [
  {
    id: "pilih",
    nomor: 1,
    judul: "Pilih Cerita Bergambar",
    ringkas: "Banyak cerita seru sesuai kelas",
    deskripsi: "Pilih cerita penuh warna yang paling kamu suka—dari taman bunga, kucing Momo, sampai liburan ke pulau kecil!",
    ilustrasi: "/ilustrasi/cerita-pagi-taman.jpg",
    alt: "Ilustrasi cerita anak menyiram bunga di taman pagi",
    badge: "Cerita Penuh Warna",
    latar: "bg-brand-soft",
    teks: "text-brand-ink",
  },
  {
    id: "baca",
    nomor: 2,
    judul: "Baca Nyaring 60 Detik",
    ringkas: "Tiap kata menyala saat dibaca",
    deskripsi: "Baca ceritanya dengan suara jelas! Huruf Lexend yang besar bisa diatur ukurannya, dan tiap kata yang kamu ucapkan langsung disorot di layar.",
    ilustrasi: "/ilustrasi/cerita-pulau-kecil.jpg",
    alt: "Ilustrasi cerita liburan di pulau kecil",
    badge: "Sorotan Kata Langsung",
    latar: "bg-sky-soft",
    teks: "text-sky-ink",
  },
  {
    id: "bintang",
    nomor: 3,
    judul: "Raih Bintang & Lencana",
    ringkas: "Rayakan setiap kemajuanmu",
    deskripsi: "Selesai membaca, kamu langsung mendapat bintang dan ucapan penyemangat! Setiap latihan membuatmu makin lancar tanpa dibanding-bandingkan.",
    ilustrasi: "/ilustrasi/cerita-lampu-surya.jpg",
    alt: "Ilustrasi anak-anak membaca di balai desa",
    badge: "Bintang Kemajuan",
    latar: "bg-warm-soft",
    teks: "text-warm-ink",
  },
  {
    id: "latihan-suara",
    nomor: 4,
    judul: "Mulai Latihan Suara!",
    ringkas: "Ayo coba membaca dengan mikrofon",
    deskripsi: "Sudah siap berlatih sendiri atau bersama orang tua? Coba langsung sesi membaca nyaring 60 detik dengan pengenalan suara tanpa perlu membuat akun!",
    ilustrasi: "/ilustrasi/cerita-umum.jpg",
    alt: "Ilustrasi anak ceria membaca buku cerita di taman",
    badge: "Praktik Langsung Gratis",
    latar: "bg-lavender-soft",
    teks: "text-lavender-ink",
  },
] as const;

export interface KartuTamanCerita {
  id: string;
  judul: string;
  jenjang: string;
  cuplikan: string;
  src: string;
  alt: string;
  kataKunci: string;
  petunjuk: string;
  hurufAcak: readonly string[];
  nada: NadaCerita;
}

export const KARTU_TAMAN_CERITA: readonly KartuTamanCerita[] = [
  {
    id: "pagi-taman",
    judul: "Pagi di Taman",
    jenjang: "Kelas 1",
    cuplikan: "Dina menyiram bunga mawar dan melati, lalu seekor kupu-kupu hinggap di daun.",
    src: "/ilustrasi/cerita-pagi-taman.jpg",
    alt: "Ilustrasi anak menyiram bunga di taman pagi",
    kataKunci: "BUNGA",
    petunjuk: "Mawar dan melati yang disiram Dina di halaman:",
    hurufAcak: ["G", "B", "A", "U", "N", "T"],
    nada: "brand",
  },
  {
    id: "kucing-momo",
    judul: "Momo Hilang",
    jenjang: "Kelas 1",
    cuplikan: "Momo suka bermain bola benang di kebun sampai tersangkut di pagar bambu.",
    src: "/ilustrasi/cerita-kucing-momo.jpg",
    alt: "Ilustrasi kucing belang bermain bola benang",
    kataKunci: "MOMO",
    petunjuk: "Nama kucing belang lucu kesayangan Nina:",
    hurufAcak: ["O", "M", "K", "O", "M", "A"],
    nada: "warm",
  },
  {
    id: "layang-layang",
    judul: "Layang-Layang Raka",
    jenjang: "Kelas 2",
    cuplikan: "Sore itu angin bertiup kencang dan layang-layang merah Raka terbang tinggi.",
    src: "/ilustrasi/cerita-layang-layang.jpg",
    alt: "Ilustrasi anak bermain layang-layang merah di lapangan",
    kataKunci: "ANGIN",
    petunjuk: "Yang membuat layang-layang terbang tinggi:",
    hurufAcak: ["N", "A", "I", "G", "N", "R"],
    nada: "sky",
  },
  {
    id: "pasar-nenek",
    judul: "Ke Pasar Bersama Nenek",
    jenjang: "Kelas 2",
    cuplikan: "Bayu membantu Nenek memilih tomat, wortel, dan kangkung segar di pasar pagi.",
    src: "/ilustrasi/cerita-pasar-nenek.jpg",
    alt: "Ilustrasi Bayu dan Nenek belanja sayur di pasar",
    kataKunci: "TOMAT",
    petunjuk: "Sayur merah bulat yang dibeli Nenek di pasar:",
    hurufAcak: ["M", "T", "A", "O", "T", "S"],
    nada: "brand",
  },
  {
    id: "pulau-kecil",
    judul: "Liburan di Pulau Kecil",
    jenjang: "Kelas 3",
    cuplikan: "Di pantai berpasir putih, seorang nelayan bercerita tentang penyu langka.",
    src: "/ilustrasi/cerita-pulau-kecil.jpg",
    alt: "Ilustrasi liburan keluarga di pulau kecil berpasir putih",
    kataKunci: "PENYU",
    petunjuk: "Hewan laut langka yang bertelur di pantai:",
    hurufAcak: ["U", "P", "N", "E", "Y", "L"],
    nada: "sky",
  },
  {
    id: "lampu-surya",
    judul: "Lampu Surya untuk Desa",
    jenjang: "Kelas 4",
    cuplikan: "Panel surya menangkap cahaya matahari siang hari agar anak-anak bisa belajar malam.",
    src: "/ilustrasi/cerita-lampu-surya.jpg",
    alt: "Ilustrasi anak-anak membaca di balai desa berlampu surya",
    kataKunci: "SURYA",
    petunjuk: "Tenaga cahaya matahari yang menerangi balai desa:",
    hurufAcak: ["Y", "S", "R", "U", "A", "P"],
    nada: "lavender",
  },
] as const;

export interface FaktaSeruItem {
  id: string;
  judul: string;
  singkat: string;
  rahasia: string;
  nada: NadaCerita;
}

export const FAKTA_SERU_MEMBACA: readonly FaktaSeruItem[] = [
  {
    id: "otak-kuat",
    judul: "Otak Makin Hebat!",
    singkat: "Klik kartu untuk buka rahasianya",
    rahasia: "Saat membaca dengan suara, mata melihat huruf, mulut melafalkan, dan telinga ikut mendengar—jadi cerita jauh lebih mudah diingat!",
    nada: "brand",
  },
  {
    id: "suara-berani",
    judul: "Makin Percaya Diri!",
    singkat: "Klik kartu untuk buka rahasianya",
    rahasia: "Berlatih membaca nyaring tiap hari membantu lidah terbiasa dengan kata-kata panjang sehingga berani bercerita di depan teman.",
    nada: "warm",
  },
  {
    id: "imajinasi-luas",
    judul: "Keliling Dunia Lewat Buku!",
    singkat: "Klik kartu untuk buka rahasianya",
    rahasia: "Dari taman bunga, pasar pagi, sampai pulau kecil penuh penyu—satu cerita membawamu bertualang ke tempat baru tanpa harus pergi jauh.",
    nada: "sky",
  },
  {
    id: "hangat-bersama",
    judul: "Seru Dibaca Bersama!",
    singkat: "Klik kartu untuk buka rahasianya",
    rahasia: "Membaca cerita bergantian bersama ayah, ibu, atau kakak membuat waktu di rumah jadi lebih seru, hangat, dan penuh tawa.",
    nada: "lavender",
  },
] as const;

export const PILIHAN_MENIT_BACA = [
  {
    menit: 5,
    ceritaBulan: 15,
    kataBulan: 1500,
    gelar: "Penjelajah Pemula",
    pesan: "Mulai santai satu cerita pendek setiap hari sudah bikin kebiasaan membaca tumbuh!",
  },
  {
    menit: 10,
    ceritaBulan: 30,
    kataBulan: 3600,
    gelar: "Sahabat Cerita",
    pesan: "Sepuluh menit sebelum tidur cukup untuk menamatkan 30 cerita seru dalam sebulan!",
  },
  {
    menit: 15,
    ceritaBulan: 45,
    kataBulan: 6000,
    gelar: "Bintang Membaca",
    pesan: "Lima belas menit sehari membuat kosakata dan kelancaran suaramu melesat cepat!",
  },
] as const;

export type PeranId = "anak" | "ortu" | "belajar";

export interface DetailPeran {
  id: PeranId;
  tab: string;
  judul: string;
  ringkas: string;
  poin: readonly string[];
  badge: string;
  latar: string;
  teks: string;
  kartu: readonly BounceCardItem[];
}

export const DAFTAR_PERAN: readonly DetailPeran[] = [
  {
    id: "anak",
    tab: "Untuk Anak",
    judul: "Membaca terasa seperti petualangan cerita",
    ringkas: "Tanpa rasa takut dibandingkan dengan teman. Anak menikmati cerita bergambar, berlatih dengan suara, dan mengumpulkan bintang kemajuannya sendiri.",
    poin: [
      "Cerita bergambar dengan huruf Lexend besar yang ukurannya bisa diatur.",
      "Sorotan kata ramah mata saat membaca nyaring selama satu menit.",
      "Perayaan bintang dan lencana pribadi setiap kali selesai berlatih membaca.",
    ],
    badge: "Ramah anak · Tanpa ranking",
    latar: "bg-warm-soft/80",
    teks: "text-warm-ink",
    kartu: [
      { id: "a1", src: "/ilustrasi/cerita-pagi-taman.jpg", alt: "Cerita taman", label: "Pagi di Taman" },
      { id: "a2", src: "/ilustrasi/cerita-kucing-momo.jpg", alt: "Cerita kucing", label: "Momo Hilang" },
      { id: "a3", src: "/ilustrasi/cerita-layang-layang.jpg", alt: "Cerita layang-layang", label: "Layang-Layang" },
      { id: "a4", src: "/ilustrasi/cerita-pulau-kecil.jpg", alt: "Cerita pulau", label: "Pulau Kecil" },
    ],
  },
  {
    id: "ortu",
    tab: "Untuk Orang Tua",
    judul: "Temani anak membaca di rumah dengan tenang",
    ringkas: "Orang tua tidak perlu membuat akun atau repot mengatur aplikasi. Cukup ajak anak memilih cerita di Pojok Baca atau berlatih suara bersama.",
    poin: [
      "Koleksi buku cerita gratis di Pojok Baca untuk dibaca bersama di rumah.",
      "Mode latihan suara gratis langsung dari peramban tanpa menyimpan rekaman audio.",
      "Bila sekolah memakai LancarBaca, orang tua menerima tautan laporan ringkas khusus anaknya.",
    ],
    badge: "Tanpa akun · Aman untuk anak",
    latar: "bg-sky-soft/80",
    teks: "text-sky-ink",
    kartu: [
      { id: "o1", src: "/ilustrasi/cerita-umum.jpg", alt: "Latihan di rumah", label: "Baca Bersama" },
      { id: "o2", src: "/ilustrasi/cerita-lampu-surya.jpg", alt: "Belajar malam", label: "Cerita Malam" },
      { id: "o3", src: "/ilustrasi/cerita-pasar-nenek.jpg", alt: "Cerita keluarga", label: "Cerita Keluarga" },
      { id: "o4", src: "/ilustrasi/maskot-baca.jpg", alt: "Bintang capaian", label: "Bintang & Semangat" },
    ],
  },
  {
    id: "belajar",
    tab: "Kenapa Menyenangkan?",
    judul: "Belajar mandiri dengan suara & permainan kata",
    ringkas: "Setiap cerita dibuat khusus untuk anak SD Indonesia—ringan, dekat dengan keseharian, dan menyenangkan untuk diucapkan keras-keras.",
    poin: [
      "Berjalan langsung di Chrome, Edge, dan Safari iPhone tanpa perlu unduh aplikasi.",
      "Tanpa rekaman audio tersimpan dan tanpa akun siswa, jadi privasi anak selalu terjaga.",
      "Cocok untuk pemanasan membaca 1 menit sebelum belajar atau bersantai di rumah.",
    ],
    badge: "Gratis · Langsung di peramban",
    latar: "bg-brand-soft/80",
    teks: "text-brand-ink",
    kartu: [
      { id: "b1", src: "/ilustrasi/cerita-pasar-nenek.jpg", alt: "Cerita pasar", label: "Cerita Harian" },
      { id: "b2", src: "/ilustrasi/cerita-pulau-kecil.jpg", alt: "Cerita pulau", label: "Petualangan" },
      { id: "b3", src: "/ilustrasi/cerita-lampu-surya.jpg", alt: "Cerita surya", label: "Sains Seru" },
      { id: "b4", src: "/ilustrasi/cerita-umum.jpg", alt: "Cerita umum", label: "Imajinasi" },
    ],
  },
] as const;

export function hitungStatistikDemo(daftarLabel: readonly Label[], batas: number) {
  const terbaca = daftarLabel.slice(0, batas);
  const benar = terbaca.filter((l) => l === "benar").length;
  const dinilai = terbaca.filter((l) => l !== "belum_dibaca").length;
  const akurasi = dinilai > 0 ? Math.round((benar / dinilai) * 100) : 0;
  const kcpm = Math.round(benar * 5.2);
  const bintang = akurasi >= 95 ? 3 : akurasi >= 80 ? 2 : 1;
  return { akurasi, kcpm, bintang };
}
