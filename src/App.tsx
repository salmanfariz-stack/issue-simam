import { useEffect, useRef, useState } from 'react';
import { DashboardSummary } from './components/DashboardSummary';
import { FirebaseNotice } from './components/FirebaseNotice';
import { IssueDetailModal } from './components/IssueDetailModal';
import { IssueForm } from './components/IssueForm';
import { IssueTable } from './components/IssueTable';
import { TopBar } from './components/TopBar';
import { getConnectionMode, subscribeKendala } from './services/kendalaService';
import type { KendalaRecord } from './types/kendala';

export default function App() {
  const [records, setRecords] = useState<KendalaRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  const formInputRef = useRef<HTMLInputElement | null>(null);
  const { mode, initError } = getConnectionMode();

  useEffect(() => {
    const unsubscribe = subscribeKendala(
      (data) => {
        setRecords(data);
        setLoading(false);
        setRuntimeError(null);
      },
      (message) => {
        setRuntimeError(message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const selectedRecord =
    selectedRecordId ? records.find((item) => item.id === selectedRecordId) || null : null;

  function handleJumpToForm() {
    const el = document.getElementById('lapor-kendala');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      formInputRef.current?.focus();
    }, 350);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <TopBar onJumpToForm={handleJumpToForm} />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <FirebaseNotice mode={mode} initError={initError} runtimeError={runtimeError} />

        <DashboardSummary records={records} loading={loading} />

        <IssueTable
          records={records}
          loading={loading}
          onSelectRecord={(record) => setSelectedRecordId(record.id)}
          onJumpToForm={handleJumpToForm}
        />

        <IssueForm titleInputRef={formInputRef} />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>Sistem Pencatatan Kendala SIMAM — Manajemen Aplikasi &amp; Infrastruktur Sekolah</span>
          <span>Koleksi Firestore: kendala_adab</span>
        </div>
      </footer>

      <IssueDetailModal
        record={selectedRecord}
        onClose={() => setSelectedRecordId(null)}
      />
    </div>
  );
}
