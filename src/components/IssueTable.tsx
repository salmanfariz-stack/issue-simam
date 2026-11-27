import { useMemo, useState } from 'react';
import { Download, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { updateKendalaStatus } from '../services/kendalaService';
import {
  STATUS_OPTIONS,
  TAHUN_AJARAN_OPTIONS,
  type KategoriKendala,
  type KendalaRecord,
  type StatusKendala,
  type TahunAjaran,
} from '../types/kendala';
import { exportKendalaToCsv, formatTanggalIndonesia } from '../utils/formatters';

interface IssueTableProps {
  records: KendalaRecord[];
  loading: boolean;
  onSelectRecord: (record: KendalaRecord) => void;
  onJumpToForm: () => void;
}

export function IssueTable({
  records,
  loading,
  onSelectRecord,
  onJumpToForm,
}: IssueTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTahun, setFilterTahun] = useState<'Semua' | TahunAjaran>('Semua');
  const [filterKategori, setFilterKategori] = useState<'Semua' | KategoriKendala>('Semua');
  const [filterStatus, setFilterStatus] = useState<'Semua' | StatusKendala>('Semua');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [inlineError, setInlineError] = useState<string | null>(null);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((item) => {
      if (filterTahun !== 'Semua' && item.tahunAjaran !== filterTahun) return false;
      if (filterKategori !== 'Semua' && item.kategori !== filterKategori) return false;
      if (filterStatus !== 'Semua' && item.status !== filterStatus) return false;
      if (q) {
        const matchPelapor = item.namaPelapor.toLowerCase().includes(q);
        const matchJudul = item.judul.toLowerCase().includes(q);
        if (!matchPelapor && !matchJudul) return false;
      }
      return true;
    });
  }, [records, searchQuery, filterTahun, filterKategori, filterStatus]);

  const hasActiveFilter =
    searchQuery.trim() !== '' ||
    filterTahun !== 'Semua' ||
    filterKategori !== 'Semua' ||
    filterStatus !== 'Semua';

  function resetFilters() {
    setSearchQuery('');
    setFilterTahun('Semua');
    setFilterKategori('Semua');
    setFilterStatus('Semua');
  }

  async function handleQuickStatusChange(record: KendalaRecord, nextStatus: StatusKendala) {
    if (nextStatus === record.status) return;
    setUpdatingId(record.id);
    setInlineError(null);
    try {
      await updateKendalaStatus(record.id, {
        status: nextStatus,
        catatanSolusi: record.catatanSolusi || '',
      });
    } catch (error) {
      console.error('Gagal memperbarui status:', error);
      setInlineError(
        error instanceof Error
          ? `Gagal mengubah status laporan: ${error.message}`
          : 'Gagal mengubah status laporan.'
      );
    } finally {
      setUpdatingId(null);
    }
  }

  function getStatusTextClass(status: StatusKendala): string {
    if (status === 'Selesai') return 'text-emerald-700 border-emerald-200 bg-emerald-50/70';
    if (status === 'Diproses') return 'text-amber-700 border-amber-200 bg-amber-50/70';
    return 'text-blue-700 border-blue-200 bg-blue-50/70';
  }

  function getPriorityTextClass(prioritas: KendalaRecord['prioritas']): string {
    if (prioritas === 'Mendesak') return 'font-semibold text-rose-700';
    if (prioritas === 'Sedang') return 'font-medium text-amber-700';
    return 'font-medium text-slate-600';
  }

  return (
    <section
      id="daftar-kendala"
      aria-labelledby="heading-daftar-kendala"
      className="rounded-xl border border-slate-200 bg-white"
    >
      {/* Header & Export */}
      <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="heading-daftar-kendala" className="text-lg font-bold tracking-tight text-slate-900">
            Daftar &amp; Manajemen Kendala
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            Menampilkan {filteredRecords.length} dari {records.length} laporan kendala (diurutkan terbaru).
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportKendalaToCsv(filteredRecords)}
          disabled={filteredRecords.length === 0}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>Export ke CSV</span>
        </button>
      </div>

      {/* Filter & Pencarian */}
      <div className="border-b border-slate-200 bg-slate-50/60 p-4 sm:px-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama pelapor atau judul kendala..."
              aria-label="Cari berdasarkan nama pelapor atau judul kendala"
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={filterTahun}
              onChange={(e) => setFilterTahun(e.target.value as 'Semua' | TahunAjaran)}
              aria-label="Filter Tahun Ajaran"
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="Semua">Semua Tahun</option>
              {TAHUN_AJARAN_OPTIONS.map((tahun) => (
                <option key={tahun} value={tahun}>
                  {tahun}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={filterKategori}
              onChange={(e) => setFilterKategori(e.target.value as 'Semua' | KategoriKendala)}
              aria-label="Filter Kategori Kendala"
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="Semua">Semua Kategori</option>
              <option value="Aplikasi">Aplikasi</option>
              <option value="Server">Server</option>
            </select>
          </div>

          <div className="flex items-center gap-2 md:col-span-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as 'Semua' | StatusKendala)}
              aria-label="Filter Status Kendala"
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="Semua">Semua Status</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  Status: {st}
                </option>
              ))}
            </select>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                title="Reset semua filter"
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {inlineError && (
        <div
          role="alert"
          className="border-b border-rose-200 bg-rose-50 px-5 py-3 text-xs text-rose-900"
        >
          {inlineError}
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="divide-y divide-slate-200 p-5">
          {[1, 2, 3].map((row) => (
            <div key={row} className="flex items-center justify-between gap-4 py-3.5">
              <div className="space-y-2 flex-1">
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="h-8 w-24 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : records.length === 0 ? (
        /* Empty State Awal */
        <div className="px-6 py-12 text-center">
          <SlidersHorizontal className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            Belum ada laporan kendala yang masuk
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
            Laporan kendala aplikasi atau server yang dikirim oleh guru maupun admin akan langsung tampil secara real-time di sini.
          </p>
          <button
            type="button"
            onClick={onJumpToForm}
            className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-800 cursor-pointer whitespace-nowrap"
          >
            Buat Laporan Kendala Pertama
          </button>
        </div>
      ) : filteredRecords.length === 0 ? (
        /* Empty State Filter */
        <div className="px-6 py-10 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Tidak ada laporan yang cocok dengan pencarian atau filter Anda
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Coba ubah kata kunci pencarian atau reset filter untuk melihat seluruh data kendala.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tampilkan Semua Kendala</span>
          </button>
        </div>
      ) : (
        <>
          {/* Tampilan Tabel Desktop */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 pl-5 pr-3">Kendala &amp; Modul</th>
                  <th className="px-3 py-3">Pelapor</th>
                  <th className="px-3 py-3">Akademik</th>
                  <th className="px-3 py-3">Prioritas</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Catatan Solusi IT</th>
                  <th className="py-3 pl-3 pr-5 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredRecords.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50/80 align-top"
                  >
                    <td className="py-3.5 pl-5 pr-3 max-w-xs">
                      <button
                        type="button"
                        onClick={() => onSelectRecord(item)}
                        className="text-left font-semibold text-slate-900 hover:text-blue-700 hover:underline cursor-pointer"
                      >
                        {item.judul}
                      </button>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                        <span
                          className={
                            item.kategori === 'Server'
                              ? 'font-semibold text-emerald-700'
                              : 'font-semibold text-blue-700'
                          }
                        >
                          {item.kategori}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.modulTerkait}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatTanggalIndonesia(item.createdAt)}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <div className="font-medium text-slate-900">{item.namaPelapor}</div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {item.peran} <span aria-hidden="true">·</span>{' '}
                        <span className="font-mono">{item.noWhatsapp}</span>
                      </div>
                    </td>

                    <td className="px-3 py-3.5 whitespace-nowrap text-xs text-slate-700 tabular-nums">
                      <div className="font-medium text-slate-900">{item.tahunAjaran}</div>
                      <div className="mt-0.5 text-slate-500">Semester {item.semester}</div>
                    </td>

                    <td className="px-3 py-3.5 whitespace-nowrap text-xs">
                      <span className={getPriorityTextClass(item.prioritas)}>
                        {item.prioritas}
                      </span>
                    </td>

                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <select
                        aria-label={`Ubah status untuk ${item.judul}`}
                        value={item.status}
                        disabled={updatingId === item.id}
                        onChange={(e) =>
                          handleQuickStatusChange(item, e.target.value as StatusKendala)
                        }
                        className={`h-8 rounded-md border px-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600/20 cursor-pointer disabled:opacity-60 ${getStatusTextClass(
                          item.status
                        )}`}
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st} className="bg-white text-slate-900">
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-3 py-3.5 max-w-[220px] text-xs text-slate-600">
                      {item.catatanSolusi ? (
                        <p className="line-clamp-2 text-slate-800">{item.catatanSolusi}</p>
                      ) : (
                        <span className="text-slate-400">Belum ada catatan solusi</span>
                      )}
                    </td>

                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectRecord(item)}
                        className="inline-flex h-8 items-center rounded-md border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-blue-700 cursor-pointer whitespace-nowrap"
                      >
                        Detail &amp; Solusi
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tampilan Kartu Mobile (HP Guru) */}
          <div className="divide-y divide-slate-200 md:hidden">
            {filteredRecords.map((item) => (
              <div key={item.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span
                        className={
                          item.kategori === 'Server'
                            ? 'font-semibold text-emerald-700'
                            : 'font-semibold text-blue-700'
                        }
                      >
                        {item.kategori}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.modulTerkait}</span>
                      <span aria-hidden="true">·</span>
                      <span className={getPriorityTextClass(item.prioritas)}>
                        {item.prioritas}
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-slate-900">{item.judul}</h3>
                  </div>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <div>
                    <span className="font-medium text-slate-800">{item.namaPelapor}</span> ({item.peran})
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono">{item.noWhatsapp}</span>
                  </div>
                  <div className="text-slate-500 tabular-nums">
                    {item.tahunAjaran} · Semester {item.semester} ·{' '}
                    <span className="font-mono">{formatTanggalIndonesia(item.createdAt)}</span>
                  </div>
                </div>

                {item.catatanSolusi && (
                  <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700 border border-slate-200">
                    <span className="font-semibold text-slate-900">Solusi IT: </span>
                    {item.catatanSolusi}
                  </p>
                )}

                <div className="flex items-center justify-between gap-3 pt-1">
                  <select
                    aria-label={`Ubah status untuk ${item.judul}`}
                    value={item.status}
                    disabled={updatingId === item.id}
                    onChange={(e) =>
                      handleQuickStatusChange(item, e.target.value as StatusKendala)
                    }
                    className={`h-11 rounded-lg border px-3 text-xs font-semibold cursor-pointer ${getStatusTextClass(
                      item.status
                    )}`}
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st} className="bg-white text-slate-900">
                        Status: {st}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => onSelectRecord(item)}
                    className="h-11 flex-1 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                  >
                    Detail &amp; Catatan IT
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
