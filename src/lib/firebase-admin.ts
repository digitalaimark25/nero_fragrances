import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { Firestore, getFirestore } from "firebase-admin/firestore";

let cachedAdminDb: Firestore | null = null;

function parseServiceAccount(raw: string) {
  const trimmed = raw.trim();
  if (trimmed.startsWith("{")) {
    return JSON.parse(trimmed);
  }
  // Support base64-encoded service account JSON
  const decoded = Buffer.from(trimmed, "base64").toString("utf8");
  return JSON.parse(decoded);
}

export function isFirebaseAdminConfigured(): boolean {
  return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_KEY?.trim());
}

export function getAdminFirestore(): Firestore | null {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!raw?.trim()) return null;

  if (!cachedAdminDb) {
    const serviceAccount = parseServiceAccount(raw);
    const app = getApps().length
      ? getApp()
      : initializeApp({
          credential: cert(serviceAccount),
        });
    cachedAdminDb = getFirestore(app);
  }

  return cachedAdminDb;
}
