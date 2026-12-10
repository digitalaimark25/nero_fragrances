import { isFirebaseConfigured } from "@/lib/firebase";
import {
  deleteProduct as deleteLocalProduct,
  deletePromoCode as deleteLocalPromoCode,
  deleteScentNote as deleteLocalScentNote,
  seedSampleData as seedLocalSampleData,
  updateOrderStatus as updateLocalOrderStatus,
  updateStoreSettings as updateLocalStoreSettings,
  upsertProduct as upsertLocalProduct,
  upsertPromoCode as upsertLocalPromoCode,
  upsertScentNote as upsertLocalScentNote,
} from "@/lib/store-service";
import {
  ActiveCartRecord,
  DailyAnalytics,
  Order,
  OrderStatus,
  Product,
  PromoCode,
  ScentNoteItem,
  StoreSettings,
} from "@/types/nero";

export interface AdminStorePayload {
  configured: boolean;
  orders: Order[];
  products: Product[];
  settings: StoreSettings;
  promoCodes: PromoCode[];
  scentNotes: ScentNoteItem[];
  dailyAnalytics: DailyAnalytics[];
  activeCarts: ActiveCartRecord[];
}

async function postAdminAction<T = { ok: boolean }>(
  body: Record<string, unknown>
): Promise<T> {
  const res = await fetch("/api/admin/store", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || "Admin request failed.");
  }
  return data;
}

export async function fetchAdminStore(): Promise<AdminStorePayload> {
  const res = await fetch("/api/admin/store", { cache: "no-store" });
  const data = (await res.json().catch(() => ({}))) as AdminStorePayload & {
    error?: string;
  };
  if (!res.ok) {
    throw new Error(data.error || "Failed to load admin store.");
  }
  return data;
}

export async function adminSeedSamples(): Promise<{ seededCount: number }> {
  if (!isFirebaseConfigured()) {
    return seedLocalSampleData();
  }
  return postAdminAction<{ seededCount: number }>({ action: "seed" });
}

export async function adminUpsertProduct(product: Product): Promise<void> {
  if (!isFirebaseConfigured()) {
    await upsertLocalProduct(product);
    return;
  }
  await postAdminAction({ action: "upsertProduct", product });
}

export async function adminDeleteProduct(productId: string): Promise<void> {
  if (!isFirebaseConfigured()) {
    await deleteLocalProduct(productId);
    return;
  }
  await postAdminAction({ action: "deleteProduct", productId });
}

export async function adminUpdateOrderStatus(
  orderId: string,
  status: OrderStatus,
  refundReason?: string
): Promise<void> {
  if (!isFirebaseConfigured()) {
    await updateLocalOrderStatus(orderId, status, refundReason);
    return;
  }
  await postAdminAction({
    action: "updateOrderStatus",
    orderId,
    status,
    ...(refundReason?.trim() ? { refundReason: refundReason.trim() } : {}),
  });
}

export async function adminUpdateSettings(
  settings: StoreSettings
): Promise<void> {
  if (!isFirebaseConfigured()) {
    await updateLocalStoreSettings(settings);
    return;
  }
  await postAdminAction({ action: "updateSettings", settings });
}

export async function adminUpsertPromo(promo: PromoCode): Promise<void> {
  if (!isFirebaseConfigured()) {
    await upsertLocalPromoCode(promo);
    return;
  }
  await postAdminAction({ action: "upsertPromo", promo });
}

export async function adminDeletePromo(promoId: string): Promise<void> {
  if (!isFirebaseConfigured()) {
    await deleteLocalPromoCode(promoId);
    return;
  }
  await postAdminAction({ action: "deletePromo", promoId });
}

export async function adminUpsertScentNote(
  note: ScentNoteItem
): Promise<void> {
  if (!isFirebaseConfigured()) {
    await upsertLocalScentNote(note);
    return;
  }
  await postAdminAction({ action: "upsertScentNote", note });
}

export async function adminDeleteScentNote(noteId: string): Promise<void> {
  if (!isFirebaseConfigured()) {
    await deleteLocalScentNote(noteId);
    return;
  }
  await postAdminAction({ action: "deleteScentNote", noteId });
}
