import { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Database, X } from 'lucide-react';

interface FirebaseNoticeProps {
  mode: 'firestore' | 'local';
  initError: string | null;
  runtimeError: string | null;
}

export function FirebaseNotice({ mode, initError, runtimeError }: FirebaseNoticeProps) {
  const [dismissed, setDismissed] = useState(false);
  const [showSteps, setShowSteps] = useState(false);

  if (runtimeError) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-900"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-rose-950">Terjadi Kendala Koneksi Firestore</p>
            <p className="mt-1 text-rose-800">{runtimeError}</p>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'firestore' || dismissed) {
    return null;
  }

  return (
    <div
      role="status"
      className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3.5 text-sm text-slate-800"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <Database className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-semibold text-slate-900">
              Mode Pratinjau Lokal Aktif — Kredensial Firebase Belum Diisi
            </p>
            <p className="mt-1 text-slate-600 leading-relaxed">
              {initError
                ? `Inisialisasi Firebase belum berhasil (${initError}). `
                : 'Konfigurasi pada file src/firebase.js masih menggunakan placeholder. '}
              Anda tetap dapat mencoba seluruh fitur pencatatan, filter, update status, dan ekspor CSV
              secara lokal di browser.
            </p>

            <div className="mt-2.5 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setShowSteps((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:underline cursor-pointer"
              >
                <span>{showSteps ? 'Tutup Panduan Konfigurasi' : 'Cara Menghubungkan ke Firebase Firestore'}</span>
                {showSteps ? (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            {showSteps && (
              <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-xs text-slate-700 leading-relaxed">
                <li>
                  Buka Firebase Console &rarr; pilih proyek sekolah &rarr;{' '}
                  <span className="font-medium text-slate-900">Project Settings &gt; Your apps</span>.
                </li>
                <li>
                  Salin objek <code className="font-mono text-blue-800">firebaseConfig</code>{' '}
                  (<code className="font-mono">apiKey</code>, <code className="font-mono">authDomain</code>,{' '}
                  <code className="font-mono">projectId</code>, <code className="font-mono">storageBucket</code>,{' '}
                  <code className="font-mono">messagingSenderId</code>, <code className="font-mono">appId</code>).
                </li>
                <li>
                  Buka file <code className="font-mono text-blue-800">src/firebase.js</code> dan tempelkan
                  kredensial tersebut menggantikan teks placeholder.
                </li>
                <li>
                  Pastikan Cloud Firestore aktif dengan koleksi bernama{' '}
                  <code className="font-mono text-blue-800">kendala_adab</code> agar sinkronisasi{' '}
                  <code className="font-mono">onSnapshot</code> berjalan otomatis.
                </li>
              </ol>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Tutup pemberitahuan konfigurasi Firebase"
          className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-blue-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer shrink-0"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
