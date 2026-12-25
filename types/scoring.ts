export type Label = "benar" | "salah" | "terlewat" | "belum_dibaca";
export type LabelKoreksi = Exclude<Label, "belum_dibaca">;

export interface RefToken {
  urutan: number;
  tampil: string;
  token: string;
  paragraf: number;
}

export interface WordResult extends RefToken {
  kataTerbaca: string | null;
  label: Label;
  dikoreksiGuru: boolean;
}

export interface Insertion {
  setelahUrutan: number;
  kata: string;
}

export interface Alignment {
  words: WordResult[];
  insertions: Insertion[];
  posisiTerakhir: number;
}

export interface Koreksi {
  urutan: number;
  label: LabelKoreksi;
}

export interface Skor {
  jumlahBenar: number;
  jumlahSalah: number;
  jumlahTerlewat: number;
  jumlahBelumDibaca: number;
  durasiDetik: number;
  kcpm: number;
  akurasi: number;
}

export interface SpeechAlternativeLike {
  transcript: string;
}

export interface SpeechResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  readonly [index: number]: SpeechAlternativeLike;
}

export interface SpeechResultEventLike {
  readonly resultIndex: number;
  readonly results: ArrayLike<SpeechResultLike>;
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: SpeechResultEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  onaudiostart: (() => void) | null;
}

export type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export type JenisGalatSuara =
  | "tidak-didukung"
  | "izin-ditolak"
  | "layanan-menolak"
  | "tidak-ada-mikrofon"
  | "butuh-https"
  | "jaringan"
  | "lainnya";

export interface SesiDraft {
  kelasId: string;
  siswaId: string;
  namaSiswa: string;
  teksId: string;
  judulTeks: string;
  isiTeks: string;
  targetKcpm: number | null;
  transkrip: string;
  durasiDetik: number;
  dibuatPada: string;
}

export interface DetailKataBaris {
  urutan: number;
  kata_acuan: string;
  kata_terbaca: string | null;
  label: Label;
  dikoreksi_guru: boolean;
}

export interface ParamSimpanSesi {
  p_durasi_detik: number;
  p_kcpm: number;
  p_akurasi: number;
  p_jumlah_benar: number;
  p_jumlah_salah: number;
  p_jumlah_terlewat: number;
  p_transkrip: string;
  p_detail: DetailKataBaris[];
}
