import { useState, type FormEvent, type RefObject } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { createKendala } from '../services/kendalaService';
import {
  MODUL_OPTIONS,
  PERAN_OPTIONS,
  PRIORITAS_OPTIONS,
  SEMESTER_OPTIONS,
  TAHUN_AJARAN_OPTIONS,
  type KategoriKendala,
  type ModulTerkait,
  type PeranPelapor,
  type Semester,
  type TahunAjaran,
  type TingkatPrioritas,
} from '../types/kendala';

interface IssueFormProps {
  titleInputRef: RefObject<HTMLInputElement | null>;
}

export function IssueForm({ titleInputRef }: IssueFormProps) {
  const [tahunAjaran, setTahunAjaran] = useState<TahunAjaran>('2025/2026');
  const [semester, setSemester] = useState<Semester>('Ganjil');
  const [namaPelapor, setNamaPelapor] = useState('');
  const [peran, setPeran] = useState<PeranPelapor>('Guru Mapel');
  const [noWhatsapp, setNoWhatsapp] = useState('');
  const [kategori, setKategori] = useState<KategoriKendala>('Aplikasi');
  const [modulTerkait, setModulTerkait] = useState<ModulTerkait>('Input Nilai Adab');
  const [prioritas, setPrioritas] = useState<TingkatPrioritas>('Sedang');
  const [perangkat, setPerangkat] = useState('');
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!namaPelapor.trim() || !noWhatsapp.trim() || !judul.trim() || !deskripsi.trim() || !perangkat.trim()) {
      setErrorMsg('Mohon lengkapi seluruh kolom bertanda wajib (*) sebelum mengirim laporan.');
      return;
    }

    setSubmitting(true);
    try {
      await createKendala({
        tahunAjaran,
        semester,
        namaPelapor: namaPelapor.trim(),
        peran,
        noWhatsapp: noWhatsapp.trim(),
        kategori,
        modulTerkait,
        prioritas,
        judul: judul.trim(),
        deskripsi: deskripsi.trim(),
        perangkat: perangkat.trim(),
      });

      setJudul('');
      setDeskripsi('');
      setPerangkat('');
      setSuccessMsg(
        'Laporan kendala berhasil dikirim dan masuk ke antrean tim IT dengan status Baru.'
      );
    } catch (error) {
      console.error('Gagal menyimpan laporan kendala:', error);
      setErrorMsg(
        error instanceof Error
          ? `Gagal mengirim laporan: ${error.message}`
          : 'Terjadi kesalahan saat menyimpan laporan kendala.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="lapor-kendala"
      aria-labelledby="heading-form-lapor"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7"
    >
      <div className="border-b border-slate-200 pb-4">
        <h2 id="heading-form-lapor" className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
          Form Lapor Kendala
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Catat kendala teknis atau bug yang Anda temukan pada SIMAM agar tim IT dapat segera menindaklanjuti.
        </p>
      </div>

      {successMsg && (
        <div
          role="status"
          className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <p>{successMsg}</p>
          </div>
          <a
            href="#daftar-kendala"
            className="text-xs font-semibold text-emerald-800 underline underline-offset-4 hover:text-emerald-950 whitespace-nowrap"
          >
            Lihat di Daftar Kendala
          </a>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
        >
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Kolom Kiri: Konteks Akademik & Data Pelapor */}
          <div className="space-y-5 lg:col-span-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="tahun-ajaran" className="block text-xs font-semibold text-slate-700">
                  Tahun Ajaran <span className="text-rose-600">*</span>
                </label>
                <select
                  id="tahun-ajaran"
                  value={tahunAjaran}
                  onChange={(e) => setTahunAjaran(e.target.value as TahunAjaran)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                >
                  {TAHUN_AJARAN_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700">
                  Semester <span className="text-rose-600">*</span>
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  {SEMESTER_OPTIONS.map((sem) => (
                    <button
                      key={sem}
                      type="button"
                      onClick={() => setSemester(sem)}
                      className={`h-9 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        semester === sem
                          ? 'bg-white text-blue-700 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {sem}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="nama-pelapor" className="block text-xs font-semibold text-slate-700">
                Nama Lengkap Pelapor <span className="text-rose-600">*</span>
              </label>
              <input
                ref={titleInputRef}
                id="nama-pelapor"
                type="text"
                required
                value={namaPelapor}
                onChange={(e) => setNamaPelapor(e.target.value)}
                placeholder="Contoh: Ust. Ahmad Fauzi, S.Pd"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="peran-pelapor" className="block text-xs font-semibold text-slate-700">
                  Peran <span className="text-rose-600">*</span>
                </label>
                <select
                  id="peran-pelapor"
                  value={peran}
                  onChange={(e) => setPeran(e.target.value as PeranPelapor)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                >
                  {PERAN_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="no-whatsapp" className="block text-xs font-semibold text-slate-700">
                  No. WhatsApp <span className="text-rose-600">*</span>
                </label>
                <input
                  id="no-whatsapp"
                  type="tel"
                  required
                  value={noWhatsapp}
                  onChange={(e) => setNoWhatsapp(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="perangkat-digunakan" className="block text-xs font-semibold text-slate-700">
                Perangkat yang Digunakan <span className="text-rose-600">*</span>
              </label>
              <input
                id="perangkat-digunakan"
                type="text"
                required
                value={perangkat}
                onChange={(e) => setPerangkat(e.target.value)}
                placeholder="Contoh: Laptop Windows 11 / Chrome, atau HP Android"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          {/* Kolom Kanan: Klasifikasi & Kronologi Kendala */}
          <div className="space-y-5 lg:col-span-7">
            <fieldset>
              <legend className="block text-xs font-semibold text-slate-700">
                Kategori Kendala <span className="text-rose-600">*</span>
              </legend>
              <div className="mt-1.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label
                  className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-2.5 transition-colors ${
                    kategori === 'Aplikasi'
                      ? 'border-blue-600 bg-blue-50/60 text-slate-900'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="kategori"
                    value="Aplikasi"
                    checked={kategori === 'Aplikasi'}
                    onChange={() => setKategori('Aplikasi')}
                    className="mt-1 h-4 w-4 text-blue-700 focus:ring-blue-600"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-slate-900">
                      Aplikasi (Bug/UI/Fitur)
                    </span>
                    <span className="block text-xs text-slate-500">
                      Tombol tidak berfungsi, tampilan terpotong, salah hitung nilai
                    </span>
                  </div>
                </label>

                <label
                  className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-2.5 transition-colors ${
                    kategori === 'Server'
                      ? 'border-emerald-600 bg-emerald-50/60 text-slate-900'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="kategori"
                    value="Server"
                    checked={kategori === 'Server'}
                    onChange={() => setKategori('Server')}
                    className="mt-1 h-4 w-4 text-emerald-600 focus:ring-emerald-600"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-slate-900">
                      Server (Down/Lambat/Database)
                    </span>
                    <span className="block text-xs text-slate-500">
                      Halaman tidak bisa diakses, error 500, loading sangat lambat
                    </span>
                  </div>
                </label>
              </div>
            </fieldset>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="modul-terkait" className="block text-xs font-semibold text-slate-700">
                  Modul Terkait <span className="text-rose-600">*</span>
                </label>
                <select
                  id="modul-terkait"
                  value={modulTerkait}
                  onChange={(e) => setModulTerkait(e.target.value as ModulTerkait)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                >
                  {MODUL_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700">
                  Tingkat Prioritas <span className="text-rose-600">*</span>
                </span>
                <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
                  {PRIORITAS_OPTIONS.map((prio) => {
                    const isSelected = prioritas === prio;
                    let activeStyle = 'bg-white text-slate-900 shadow-xs';
                    if (isSelected && prio === 'Mendesak') {
                      activeStyle = 'bg-rose-600 text-white shadow-xs';
                    } else if (isSelected && prio === 'Sedang') {
                      activeStyle = 'bg-amber-600 text-white shadow-xs';
                    } else if (isSelected && prio === 'Rendah') {
                      activeStyle = 'bg-white text-blue-700 shadow-xs';
                    }
                    return (
                      <button
                        key={prio}
                        type="button"
                        onClick={() => setPrioritas(prio)}
                        className={`h-9 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          isSelected ? activeStyle : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {prio}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="judul-kendala" className="block text-xs font-semibold text-slate-700">
                Judul Kendala <span className="text-rose-600">*</span>
              </label>
              <input
                id="judul-kendala"
                type="text"
                required
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Ringkas kendala dalam satu kalimat, misal: Nilai adab kelas 8B gagal tersimpan"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label htmlFor="deskripsi-kronologi" className="block text-xs font-semibold text-slate-700">
                Deskripsi Kronologi <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="deskripsi-kronologi"
                required
                rows={4}
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Jelaskan langkah-langkah sebelum kendala terjadi, pesan error yang muncul, atau kelas/siswa yang terdampak..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Laporan akan langsung tercatat dengan waktu server dan dapat dipantau progres penanganannya di tabel di atas.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
          >
            <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{submitting ? 'Mengirim Laporan...' : 'Kirim Laporan Kendala'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
