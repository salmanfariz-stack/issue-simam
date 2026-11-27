import { useEffect, useState, type FormEvent } from 'react';
import { ExternalLink, Save, X } from 'lucide-react';
import { updateKendalaStatus } from '../services/kendalaService';
import { STATUS_OPTIONS, type KendalaRecord, type StatusKendala } from '../types/kendala';
import { formatTanggalIndonesia, formatWhatsAppUrl } from '../utils/formatters';

interface IssueDetailModalProps {
  record: KendalaRecord | null;
  onClose: () => void;
}

export function IssueDetailModal({ record, onClose }: IssueDetailModalProps) {
  const [status, setStatus] = useState<StatusKendala>('Baru');
  const [catatanSolusi, setCatatanSolusi] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (record) {
      setStatus(record.status);
      setCatatanSolusi(record.catatanSolusi || '');
      setErrorMsg(null);
    }
  }, [record]);

  useEffect(() => {
    if (!record) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [record, onClose]);

  if (!record) return null;

  const waUrl = formatWhatsAppUrl(record.noWhatsapp);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!record) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      await updateKendalaStatus(record.id, {
        status,
        catatanSolusi: catatanSolusi.trim(),
      });
      onClose();
    } catch (error) {
      console.error('Gagal memperbarui kendala:', error);
      setErrorMsg(
        error instanceof Error
          ? `Gagal menyimpan perubahan: ${error.message}`
          : 'Gagal menyimpan pembaruan status kendala.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-detail-title"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-5 sm:rounded-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono">{record.id}</span>
              <span aria-hidden="true">·</span>
              <span>{record.tahunAjaran}</span>
              <span aria-hidden="true">·</span>
              <span>Semester {record.semester}</span>
              <span aria-hidden="true">·</span>
              <span>{record.kategori}</span>
            </div>
            <h3 id="modal-detail-title" className="mt-1.5 text-lg font-bold text-slate-900">
              {record.judul}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail kendala"
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Info Pelapor & Perangkat */}
          <dl className="grid grid-cols-1 gap-x-6 gap-y-3 border-b border-slate-200 pb-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-slate-500">Pelapor</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {record.namaPelapor} <span className="text-slate-500">({record.peran})</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">No. WhatsApp</dt>
              <dd className="mt-0.5 flex items-center gap-2 font-mono text-slate-900">
                <span>{record.noWhatsapp}</span>
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    <span>Hubungi</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Modul & Prioritas</dt>
              <dd className="mt-0.5 text-slate-900">
                {record.modulTerkait}{' '}
                <span aria-hidden="true" className="text-slate-400">·</span>{' '}
                <span
                  className={
                    record.prioritas === 'Mendesak'
                      ? 'font-semibold text-rose-700'
                      : record.prioritas === 'Sedang'
                        ? 'font-semibold text-amber-700'
                        : 'font-medium text-slate-700'
                  }
                >
                  Prioritas {record.prioritas}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Perangkat</dt>
              <dd className="mt-0.5 text-slate-900">{record.perangkat}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Dilaporkan Pada</dt>
              <dd className="mt-0.5 font-mono text-xs text-slate-700 tabular-nums">
                {formatTanggalIndonesia(record.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Terakhir Diperbarui</dt>
              <dd className="mt-0.5 font-mono text-xs text-slate-700 tabular-nums">
                {formatTanggalIndonesia(record.updatedAt)}
              </dd>
            </div>
          </dl>

          {/* Kronologi */}
          <div>
            <h4 className="text-xs font-semibold text-slate-700">Deskripsi Kronologi</h4>
            <p className="mt-1.5 whitespace-pre-wrap rounded-lg bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-800 border border-slate-200">
              {record.deskripsi}
            </p>
          </div>

          {/* Form Tindak Lanjut IT */}
          <form onSubmit={handleSave} className="space-y-4 border-t border-slate-200 pt-5">
            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
              >
                {errorMsg}
              </div>
            )}

            <div>
              <span className="block text-xs font-semibold text-slate-700">
                Ubah Status Penanganan
              </span>
              <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-lg bg-slate-100 p-1">
                {STATUS_OPTIONS.map((item) => {
                  const active = status === item;
                  let activeClass = 'bg-white text-slate-900 shadow-xs';
                  if (active && item === 'Baru') {
                    activeClass = 'bg-blue-700 text-white shadow-xs';
                  } else if (active && item === 'Diproses') {
                    activeClass = 'bg-amber-600 text-white shadow-xs';
                  } else if (active && item === 'Selesai') {
                    activeClass = 'bg-emerald-600 text-white shadow-xs';
                  }
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setStatus(item)}
                      className={`h-10 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active ? activeClass : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="catatan-solusi-it" className="block text-xs font-semibold text-slate-700">
                Catatan Solusi IT
              </label>
              <textarea
                id="catatan-solusi-it"
                rows={3}
                value={catatanSolusi}
                onChange={(e) => setCatatanSolusi(e.target.value)}
                placeholder="Tuliskan hasil pengecekan, tindakan perbaikan, atau arahan untuk guru pelapor..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="h-11 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{saving ? 'Menyimpan...' : 'Simpan Pembaruan'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
