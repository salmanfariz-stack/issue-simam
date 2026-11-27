import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

/**
 * ============================================================================
 * KONFIGURASI FIREBASE FIRESTORE - SIMAM ISSUE TRACKER
 * ============================================================================
 * Cara mengisi konfigurasi dari Firebase Console:
 * 1. Buka https://console.firebase.google.com/ dan pilih proyek Firebase Anda.
 * 2. Klik ikon Gerigi (Project settings) di pojok kiri atas sebelah Project Overview.
 * 3. Gulir ke bawah ke bagian "Your apps". Jika belum ada Web App, klik ikon "</>"
 *    untuk mendaftarkan aplikasi web baru.
 * 4. Pada bagian "SDK setup and configuration" (pilih opsi "Config"), salin nilai
 *    apiKey, authDomain, projectId, storageBucket, messagingSenderId, dan appId.
 * 5. Tempelkan (paste) nilai tersebut menggantikan placeholder di bawah ini.
 * 6. Pastikan Firestore Database sudah dibuat dan Security Rules mengizinkan
 *    baca/tulis pada koleksi "kendala_adab" sesuai kebutuhan sekolah Anda.
 * ============================================================================
 */
const firebaseConfig = {
  apiKey: 'MASUKKAN_API_KEY_ANDA',
  authDomain: 'MASUKKAN_PROJECT_ID_ANDA.firebaseapp.com',
  projectId: 'MASUKKAN_PROJECT_ID_ANDA',
  storageBucket: 'MASUKKAN_PROJECT_ID_ANDA.firebasestorage.app',
  messagingSenderId: 'MASUKKAN_MESSAGING_SENDER_ID_ANDA',
  appId: 'MASUKKAN_APP_ID_ANDA',
};

export const COLLECTION_NAME = 'kendala_adab';

function hasValidValue(value, placeholderPrefix) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.includes(placeholderPrefix) || trimmed.includes('YOUR_') || trimmed.includes('MASUKKAN_')) {
    return false;
  }
  return true;
}

export const isFirebaseConfigured =
  hasValidValue(firebaseConfig.apiKey, 'MASUKKAN_') &&
  hasValidValue(firebaseConfig.authDomain, 'MASUKKAN_') &&
  hasValidValue(firebaseConfig.projectId, 'MASUKKAN_') &&
  hasValidValue(firebaseConfig.appId, 'MASUKKAN_');

/** @type {import('firebase/app').FirebaseApp | null} */
let app = null;

/** @type {import('firebase/firestore').Firestore | null} */
let db = null;

/** @type {string | null} */
let firebaseInitError = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  } catch (error) {
    firebaseInitError = error instanceof Error ? error.message : 'Gagal menginisialisasi Firebase.';
  }
}

export { app, db, firebaseInitError };
