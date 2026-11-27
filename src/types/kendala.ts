export type TahunAjaran = '2025/2026' | '2026/2027' | '2027/2028';

export type Semester = 'Ganjil' | 'Genap';

export type PeranPelapor = 'Guru Mapel' | 'Wali Kelas' | 'Admin TU' | 'Kepala Sekolah';

export type KategoriKendala = 'Aplikasi' | 'Server';

export type ModulTerkait =
  | 'Login & Akun'
  | 'Input Nilai Adab'
  | 'Sinkronisasi Data'
  | 'Cetak Rapor'
  | 'Lainnya';

export type TingkatPrioritas = 'Rendah' | 'Sedang' | 'Mendesak';

export type StatusKendala = 'Baru' | 'Diproses' | 'Selesai';

export interface KendalaRecord {
  id: string;
  tahunAjaran: TahunAjaran;
  semester: Semester;
  namaPelapor: string;
  peran: PeranPelapor;
  noWhatsapp: string;
  kategori: KategoriKendala;
  modulTerkait: ModulTerkait;
  prioritas: TingkatPrioritas;
  judul: string;
  deskripsi: string;
  perangkat: string;
  status: StatusKendala;
  catatanSolusi: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface CreateKendalaInput {
  tahunAjaran: TahunAjaran;
  semester: Semester;
  namaPelapor: string;
  peran: PeranPelapor;
  noWhatsapp: string;
  kategori: KategoriKendala;
  modulTerkait: ModulTerkait;
  prioritas: TingkatPrioritas;
  judul: string;
  deskripsi: string;
  perangkat: string;
}

export interface UpdateKendalaInput {
  status: StatusKendala;
  catatanSolusi: string;
}

export const TAHUN_AJARAN_OPTIONS: TahunAjaran[] = ['2025/2026', '2026/2027', '2027/2028'];

export const SEMESTER_OPTIONS: Semester[] = ['Ganjil', 'Genap'];

export const PERAN_OPTIONS: PeranPelapor[] = [
  'Guru Mapel',
  'Wali Kelas',
  'Admin TU',
  'Kepala Sekolah',
];

export const MODUL_OPTIONS: ModulTerkait[] = [
  'Login & Akun',
  'Input Nilai Adab',
  'Sinkronisasi Data',
  'Cetak Rapor',
  'Lainnya',
];

export const PRIORITAS_OPTIONS: TingkatPrioritas[] = ['Rendah', 'Sedang', 'Mendesak'];

export const STATUS_OPTIONS: StatusKendala[] = ['Baru', 'Diproses', 'Selesai'];
