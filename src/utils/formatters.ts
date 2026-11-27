import type { KendalaRecord } from '../types/kendala';

export function formatTanggalIndonesia(date: Date | null): string {
  if (!date) return 'Menunggu sinkronisasi...';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatWhatsAppUrl(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return null;
  if (digits.startsWith('0')) {
    return `https://wa.me/62${digits.slice(1)}`;
  }
  if (digits.startsWith('62')) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/${digits}`;
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/\r?\n/g, ' ').replace(/"/g, '""');
  return `"${safe}"`;
}

export function exportKendalaToCsv(records: KendalaRecord[]): void {
  const headers = [
    'ID Laporan',
    'Tanggal Lapor',
    'Tahun Ajaran',
    'Semester',
    'Nama Pelapor',
    'Peran',
    'No. WhatsApp',
    'Kategori',
    'Modul Terkait',
    'Prioritas',
    'Judul Kendala',
    'Deskripsi Kronologi',
    'Perangkat',
    'Status',
    'Catatan Solusi IT',
    'Terakhir Diperbarui',
  ];

  const rows = records.map((item) => [
    item.id,
    item.createdAt ? formatTanggalIndonesia(item.createdAt) : '-',
    item.tahunAjaran,
    item.semester,
    item.namaPelapor,
    item.peran,
    item.noWhatsapp,
    item.kategori,
    item.modulTerkait,
    item.prioritas,
    item.judul,
    item.deskripsi,
    item.perangkat,
    item.status,
    item.catatanSolusi || '-',
    item.updatedAt ? formatTanggalIndonesia(item.updatedAt) : '-',
  ]);

  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map((cell) => escapeCsvCell(String(cell))).join(',')),
  ];

  // Tambahkan UTF-8 BOM agar Excel membaca karakter dengan rapi
  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const today = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `rekap-kendala-simam-${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
