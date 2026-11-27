import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { COLLECTION_NAME, db, firebaseInitError, isFirebaseConfigured } from '../firebase.js';
import type {
  CreateKendalaInput,
  KendalaRecord,
  StatusKendala,
  UpdateKendalaInput,
} from '../types/kendala';

const LOCAL_STORAGE_KEY = 'simam_kendala_adab_local_v1';
const localListeners = new Set<(records: KendalaRecord[]) => void>();

function parseTimestamp(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

function normalizeRecord(id: string, raw: Record<string, unknown>): KendalaRecord {
  const statusRaw = raw.status;
  const status: StatusKendala =
    statusRaw === 'Diproses' || statusRaw === 'Selesai' ? statusRaw : 'Baru';

  return {
    id,
    tahunAjaran: (raw.tahunAjaran as KendalaRecord['tahunAjaran']) || '2025/2026',
    semester: raw.semester === 'Genap' ? 'Genap' : 'Ganjil',
    namaPelapor: String(raw.namaPelapor || ''),
    peran: (raw.peran as KendalaRecord['peran']) || 'Guru Mapel',
    noWhatsapp: String(raw.noWhatsapp || ''),
    kategori: raw.kategori === 'Server' ? 'Server' : 'Aplikasi',
    modulTerkait: (raw.modulTerkait as KendalaRecord['modulTerkait']) || 'Lainnya',
    prioritas:
      raw.prioritas === 'Rendah' || raw.prioritas === 'Mendesak' ? raw.prioritas : 'Sedang',
    judul: String(raw.judul || ''),
    deskripsi: String(raw.deskripsi || ''),
    perangkat: String(raw.perangkat || ''),
    status,
    catatanSolusi: String(raw.catatanSolusi || ''),
    createdAt: parseTimestamp(raw.createdAt),
    updatedAt: parseTimestamp(raw.updatedAt),
  };
}

function readLocalRecords(): KendalaRecord[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<Record<string, unknown>>;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => normalizeRecord(String(item.id || ''), item))
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  } catch {
    return [];
  }
}

function writeLocalRecords(records: KendalaRecord[]) {
  const serializable = records.map((item) => ({
    ...item,
    createdAt: item.createdAt ? item.createdAt.toISOString() : null,
    updatedAt: item.updatedAt ? item.updatedAt.toISOString() : null,
  }));
  window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(serializable));
  localListeners.forEach((listener) => listener(records));
}

export function getConnectionMode(): {
  mode: 'firestore' | 'local';
  initError: string | null;
} {
  if (isFirebaseConfigured && db) {
    return { mode: 'firestore', initError: null };
  }
  return { mode: 'local', initError: firebaseInitError };
}

export function subscribeKendala(
  onData: (records: KendalaRecord[]) => void,
  onError: (message: string) => void
): () => void {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((docSnap) =>
          normalizeRecord(docSnap.id, docSnap.data() as Record<string, unknown>)
        );
        items.sort((a, b) => (b.createdAt?.getTime() || Date.now()) - (a.createdAt?.getTime() || Date.now()));
        onData(items);
      },
      (error) => {
        console.error('Firestore onSnapshot error:', error);
        if (error.code === 'permission-denied') {
          onError(
            'Akses ke koleksi Firestore "kendala_adab" ditolak (permission-denied). Periksa Security Rules di Firebase Console.'
          );
        } else {
          onError(`Gagal memuat data real-time dari Firestore: ${error.message}`);
        }
      }
    );
  }

  // Fallback lokal ketika firebaseConfig belum diisi kredensial valid
  const initial = readLocalRecords();
  onData(initial);
  localListeners.add(onData);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === LOCAL_STORAGE_KEY) {
      onData(readLocalRecords());
    }
  };
  window.addEventListener('storage', handleStorage);

  return () => {
    localListeners.delete(onData);
    window.removeEventListener('storage', handleStorage);
  };
}

export async function createKendala(input: CreateKendalaInput): Promise<void> {
  if (isFirebaseConfigured && db) {
    await addDoc(collection(db, COLLECTION_NAME), {
      ...input,
      status: 'Baru',
      catatanSolusi: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return;
  }

  const now = new Date();
  const id = `SIMAM-${Date.now().toString(36).toUpperCase()}`;
  const newRecord: KendalaRecord = {
    id,
    ...input,
    status: 'Baru',
    catatanSolusi: '',
    createdAt: now,
    updatedAt: now,
  };
  const existing = readLocalRecords();
  writeLocalRecords([newRecord, ...existing]);
}

export async function updateKendalaStatus(
  id: string,
  update: UpdateKendalaInput
): Promise<void> {
  if (isFirebaseConfigured && db) {
    const ref = doc(db, COLLECTION_NAME, id);
    await updateDoc(ref, {
      status: update.status,
      catatanSolusi: update.catatanSolusi,
      updatedAt: serverTimestamp(),
    });
    return;
  }

  const existing = readLocalRecords();
  const now = new Date();
  const updated = existing.map((item) =>
    item.id === id
      ? {
          ...item,
          status: update.status,
          catatanSolusi: update.catatanSolusi,
          updatedAt: now,
        }
      : item
  );
  writeLocalRecords(updated);
}
