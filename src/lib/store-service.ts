import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { getFirestoreDb, isFirebaseConfigured } from "@/lib/firebase";
import { SCENT_NOTES_LIBRARY } from "@/lib/scentNotesData";
import {
  DEFAULT_PROMO_CODES,
  DEFAULT_SETTINGS,
  SAMPLE_PRODUCTS,
} from "@/lib/seed-data";
import {
  Order,
  OrderStatus,
  Product,
  PromoCode,
  ScentNoteItem,
  StoreSettings,
} from "@/types/nero";

const LOCAL_KEYS = {
  products: "nero_demo_products_v1",
  orders: "nero_demo_orders_v1",
  settings: "nero_demo_settings_v1",
  promos: "nero_demo_promos_v1",
  scentNotes: "nero_demo_scent_notes_v1",
};

function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("nero-local-sync", { detail: key }));
  } catch {
    // Ignore storage quota issues
  }
}

export function getBackendMode(): "firebase" | "demo" {
  return isFirebaseConfigured() ? "firebase" : "demo";
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object") {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        cleaned[k] = stripUndefined(v);
      }
    }
    return cleaned as T;
  }
  return value;
}

// ==========================================
// PRODUCTS
// ==========================================
export function subscribeProducts(
  onData: (products: Product[]) => void,
  onError?: (err: Error) => void
): () => void {
  const db = getFirestoreDb();
  if (!db) {
    const initial = readLocal<Product[]>(LOCAL_KEYS.products, SAMPLE_PRODUCTS);
    onData(initial);
    const handler = () => {
      onData(readLocal<Product[]>(LOCAL_KEYS.products, SAMPLE_PRODUCTS));
    };
    if (typeof window !== "undefined") {
      window.addEventListener("nero-local-sync", handler);
      window.addEventListener("storage", handler);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("nero-local-sync", handler);
        window.removeEventListener("storage", handler);
      }
    };
  }

  const q = query(collection(db, "products"), orderBy("createdAt", "asc"));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData(SAMPLE_PRODUCTS);
        return;
      }
      const list: Product[] = snap.docs.map((d) => ({
        ...(d.data() as Product),
        id: d.id,
      }));
      onData(list);
    },
    (err) => {
      onError?.(err);
      onData(SAMPLE_PRODUCTS);
    }
  );
}

export async function upsertProduct(product: Product): Promise<void> {
  const db = getFirestoreDb();
  if (!db) {
    const list = readLocal<Product[]>(LOCAL_KEYS.products, SAMPLE_PRODUCTS);
    const idx = list.findIndex((p) => p.id === product.id);
    const next =
      idx >= 0
        ? list.map((p) => (p.id === product.id ? product : p))
        : [...list, product];
    writeLocal(LOCAL_KEYS.products, next);
    return;
  }

  await setDoc(doc(db, "products", product.id), product, { merge: true });
}

export async function deleteProduct(productId: string): Promise<void> {
  const db = getFirestoreDb();
  if (!db) {
    const list = readLocal<Product[]>(LOCAL_KEYS.products, SAMPLE_PRODUCTS);
    writeLocal(
      LOCAL_KEYS.products,
      list.filter((p) => p.id !== productId)
    );
    return;
  }

  await deleteDoc(doc(db, "products", productId));
}

export async function uploadProductImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  });

  const data = (await res.json().catch(() => ({}))) as {
    url?: string;
    error?: string;
  };

  if (!res.ok || !data.url) {
    throw new Error(data.error || "Failed to upload image to Vercel Blob.");
  }

  return data.url;
}

// ==========================================
// ORDERS
// ==========================================
export function subscribeOrders(
  onData: (orders: Order[]) => void,
  onError?: (err: Error) => void
): () => void {
  const db = getFirestoreDb();
  if (!db) {
    const initial = readLocal<Order[]>(LOCAL_KEYS.orders, []);
    onData(initial.sort((a, b) => b.createdAt - a.createdAt));
    const handler = () => {
      const next = readLocal<Order[]>(LOCAL_KEYS.orders, []);
      onData(next.sort((a, b) => b.createdAt - a.createdAt));
    };
    if (typeof window !== "undefined") {
      window.addEventListener("nero-local-sync", handler);
      window.addEventListener("storage", handler);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("nero-local-sync", handler);
        window.removeEventListener("storage", handler);
      }
    };
  }

  const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snap) => {
      const list: Order[] = snap.docs.map((d) => ({
        ...(d.data() as Order),
        id: d.id,
      }));
      onData(list);
    },
    (err) => {
      onError?.(err);
    }
  );
}

export async function createOrderRecord(order: Order): Promise<void> {
  const cleanOrder = stripUndefined(order);
  const db = getFirestoreDb();
  if (!db) {
    const list = readLocal<Order[]>(LOCAL_KEYS.orders, []);
    writeLocal(LOCAL_KEYS.orders, [cleanOrder, ...list]);
    return;
  }

  await setDoc(doc(db, "orders", cleanOrder.id), cleanOrder);
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  refundReason?: string
): Promise<void> {
  const refundFields =
    status === "Refunded"
      ? {
          refundedAt: Date.now(),
          ...(refundReason?.trim() ? { refundReason: refundReason.trim() } : {}),
        }
      : {};

  const db = getFirestoreDb();
  if (!db) {
    const list = readLocal<Order[]>(LOCAL_KEYS.orders, []);
    writeLocal(
      LOCAL_KEYS.orders,
      list.map((o) => (o.id === orderId ? { ...o, status, ...refundFields } : o))
    );
    return;
  }

  await updateDoc(doc(db, "orders", orderId), { status, ...refundFields });
}

// ==========================================
// SETTINGS
// ==========================================
export function subscribeSettings(
  onData: (settings: StoreSettings) => void
): () => void {
  const db = getFirestoreDb();
  if (!db) {
    onData(readLocal<StoreSettings>(LOCAL_KEYS.settings, DEFAULT_SETTINGS));
    const handler = () => {
      onData(readLocal<StoreSettings>(LOCAL_KEYS.settings, DEFAULT_SETTINGS));
    };
    if (typeof window !== "undefined") {
      window.addEventListener("nero-local-sync", handler);
      window.addEventListener("storage", handler);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("nero-local-sync", handler);
        window.removeEventListener("storage", handler);
      }
    };
  }

  return onSnapshot(
    doc(db, "settings", "storefront"),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_SETTINGS);
        return;
      }
      onData({ ...DEFAULT_SETTINGS, ...(snap.data() as Partial<StoreSettings>) });
    },
    () => {
      onData(DEFAULT_SETTINGS);
    }
  );
}

export async function updateStoreSettings(
  settings: StoreSettings
): Promise<void> {
  const db = getFirestoreDb();
  if (!db) {
    writeLocal(LOCAL_KEYS.settings, settings);
    return;
  }

  await setDoc(doc(db, "settings", "storefront"), settings, { merge: true });
}

// ==========================================
// PROMO CODES
// ==========================================
export function subscribePromoCodes(
  onData: (promos: PromoCode[]) => void
): () => void {
  const db = getFirestoreDb();
  if (!db) {
    onData(readLocal<PromoCode[]>(LOCAL_KEYS.promos, DEFAULT_PROMO_CODES));
    const handler = () => {
      onData(readLocal<PromoCode[]>(LOCAL_KEYS.promos, DEFAULT_PROMO_CODES));
    };
    if (typeof window !== "undefined") {
      window.addEventListener("nero-local-sync", handler);
      window.addEventListener("storage", handler);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("nero-local-sync", handler);
        window.removeEventListener("storage", handler);
      }
    };
  }

  return onSnapshot(
    collection(db, "promoCodes"),
    (snap) => {
      if (snap.empty) {
        onData(DEFAULT_PROMO_CODES);
        return;
      }
      onData(
        snap.docs.map((d) => ({ ...(d.data() as PromoCode), id: d.id }))
      );
    },
    () => {
      onData(DEFAULT_PROMO_CODES);
    }
  );
}

export async function upsertPromoCode(promo: PromoCode): Promise<void> {
  const db = getFirestoreDb();
  const normalized: PromoCode = {
    ...promo,
    code: promo.code.trim().toUpperCase(),
  };
  if (!db) {
    const list = readLocal<PromoCode[]>(LOCAL_KEYS.promos, DEFAULT_PROMO_CODES);
    const idx = list.findIndex((p) => p.id === normalized.id);
    const next =
      idx >= 0
        ? list.map((p) => (p.id === normalized.id ? normalized : p))
        : [...list, normalized];
    writeLocal(LOCAL_KEYS.promos, next);
    return;
  }

  await setDoc(doc(db, "promoCodes", normalized.id), normalized, {
    merge: true,
  });
}

export async function deletePromoCode(id: string): Promise<void> {
  const db = getFirestoreDb();
  if (!db) {
    const list = readLocal<PromoCode[]>(LOCAL_KEYS.promos, DEFAULT_PROMO_CODES);
    writeLocal(
      LOCAL_KEYS.promos,
      list.filter((p) => p.id !== id)
    );
    return;
  }

  await deleteDoc(doc(db, "promoCodes", id));
}

export async function validatePromoCode(
  codeInput: string
): Promise<PromoCode | null> {
  const normalized = codeInput.trim().toUpperCase();
  if (!normalized) return null;

  const db = getFirestoreDb();
  if (!db) {
    const list = readLocal<PromoCode[]>(LOCAL_KEYS.promos, DEFAULT_PROMO_CODES);
    return list.find((p) => p.code === normalized && p.active) || null;
  }

  const q = query(
    collection(db, "promoCodes"),
    where("code", "==", normalized),
    where("active", "==", true)
  );
  const snap = await getDocs(q);
  if (snap.empty) {
    // Also allow default promo codes if no active promoCodes exist in Firestore yet
    const activeSnap = await getDocs(
      query(collection(db, "promoCodes"), where("active", "==", true))
    );
    if (activeSnap.empty) {
      return (
        DEFAULT_PROMO_CODES.find((p) => p.code === normalized && p.active) ||
        null
      );
    }
    return null;
  }
  const d = snap.docs[0];
  return { ...(d.data() as PromoCode), id: d.id };
}

// ==========================================
// SCENT NOTES LIBRARY
// ==========================================
export function subscribeScentNotes(
  onData: (notes: ScentNoteItem[]) => void
): () => void {
  const db = getFirestoreDb();
  if (!db) {
    onData(readLocal<ScentNoteItem[]>(LOCAL_KEYS.scentNotes, SCENT_NOTES_LIBRARY));
    const handler = () => {
      onData(
        readLocal<ScentNoteItem[]>(LOCAL_KEYS.scentNotes, SCENT_NOTES_LIBRARY)
      );
    };
    if (typeof window !== "undefined") {
      window.addEventListener("nero-local-sync", handler);
      window.addEventListener("storage", handler);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("nero-local-sync", handler);
        window.removeEventListener("storage", handler);
      }
    };
  }

  return onSnapshot(
    collection(db, "scentNotes"),
    (snap) => {
      if (snap.empty) {
        onData(SCENT_NOTES_LIBRARY);
        return;
      }
      onData(
        snap.docs.map((d) => ({ ...(d.data() as ScentNoteItem), id: d.id }))
      );
    },
    () => {
      onData(SCENT_NOTES_LIBRARY);
    }
  );
}

export async function upsertScentNote(note: ScentNoteItem): Promise<void> {
  const cleanNote = stripUndefined(note);
  const db = getFirestoreDb();
  if (!db) {
    const list = readLocal<ScentNoteItem[]>(
      LOCAL_KEYS.scentNotes,
      SCENT_NOTES_LIBRARY
    );
    const idx = list.findIndex((n) => n.id === cleanNote.id);
    const next =
      idx >= 0
        ? list.map((n) => (n.id === cleanNote.id ? cleanNote : n))
        : [...list, cleanNote];
    writeLocal(LOCAL_KEYS.scentNotes, next);
    return;
  }

  await setDoc(doc(db, "scentNotes", cleanNote.id), cleanNote, { merge: true });
}

export async function deleteScentNote(id: string): Promise<void> {
  const db = getFirestoreDb();
  if (!db) {
    const list = readLocal<ScentNoteItem[]>(
      LOCAL_KEYS.scentNotes,
      SCENT_NOTES_LIBRARY
    );
    writeLocal(
      LOCAL_KEYS.scentNotes,
      list.filter((n) => n.id !== id)
    );
    return;
  }

  await deleteDoc(doc(db, "scentNotes", id));
}

// ==========================================
// SEEDING (1-CLICK OR AUTO-SEED)
// ==========================================
export async function seedSampleData(): Promise<{ seededCount: number }> {
  const db = getFirestoreDb();
  if (!db) {
    writeLocal(LOCAL_KEYS.products, SAMPLE_PRODUCTS);
    writeLocal(LOCAL_KEYS.settings, DEFAULT_SETTINGS);
    writeLocal(LOCAL_KEYS.promos, DEFAULT_PROMO_CODES);
    writeLocal(LOCAL_KEYS.scentNotes, SCENT_NOTES_LIBRARY);
    return { seededCount: SAMPLE_PRODUCTS.length };
  }

  await Promise.all([
    ...SAMPLE_PRODUCTS.map((p) =>
      setDoc(doc(db, "products", p.id), p, { merge: true })
    ),
    setDoc(doc(db, "settings", "storefront"), DEFAULT_SETTINGS, { merge: true }),
    ...DEFAULT_PROMO_CODES.map((c) =>
      setDoc(doc(db, "promoCodes", c.id), c, { merge: true })
    ),
    ...SCENT_NOTES_LIBRARY.map((n) =>
      setDoc(doc(db, "scentNotes", n.id), n, { merge: true })
    ),
  ]);

  return { seededCount: SAMPLE_PRODUCTS.length };
}
