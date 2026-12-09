import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAdminFirestore } from "@/lib/firebase-admin";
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
  StoreSettings,
} from "@/types/nero";

export async function GET(req: NextRequest) {
  if (!isAdminAuthenticated(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getAdminFirestore();
  if (!db) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "FIREBASE_SERVICE_ACCOUNT_KEY is not set in Vercel Environment Variables. Add your Firebase Service Account JSON to manage Firestore from /admin.",
      },
      { status: 503 }
    );
  }

  try {
    const [ordersSnap, productsSnap, settingsSnap, promosSnap] =
      await Promise.all([
        db.collection("orders").orderBy("createdAt", "desc").get(),
        db.collection("products").orderBy("createdAt", "asc").get(),
        db.collection("settings").doc("storefront").get(),
        db.collection("promoCodes").get(),
      ]);

    const orders: Order[] = ordersSnap.docs.map((d) => ({
      ...(d.data() as Order),
      id: d.id,
    }));

    const products: Product[] = productsSnap.empty
      ? SAMPLE_PRODUCTS
      : productsSnap.docs.map((d) => ({
          ...(d.data() as Product),
          id: d.id,
        }));

    const settings: StoreSettings = settingsSnap.exists
      ? {
          ...DEFAULT_SETTINGS,
          ...(settingsSnap.data() as Partial<StoreSettings>),
        }
      : DEFAULT_SETTINGS;

    const promoCodes: PromoCode[] = promosSnap.empty
      ? DEFAULT_PROMO_CODES
      : promosSnap.docs.map((d) => ({
          ...(d.data() as PromoCode),
          id: d.id,
        }));

    return NextResponse.json({
      configured: true,
      orders,
      products,
      settings,
      promoCodes,
    });
  } catch (err) {
    console.error("Admin Firestore GET error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to load admin data from Firestore.",
      },
      { status: 500 }
    );
  }
}

type AdminActionBody =
  | { action: "seed" }
  | { action: "upsertProduct"; product: Product }
  | { action: "deleteProduct"; productId: string }
  | {
      action: "updateOrderStatus";
      orderId: string;
      status: OrderStatus;
      refundReason?: string;
    }
  | { action: "updateSettings"; settings: StoreSettings }
  | { action: "upsertPromo"; promo: PromoCode }
  | { action: "deletePromo"; promoId: string };

export async function POST(req: NextRequest) {
  if (!isAdminAuthenticated(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getAdminFirestore();
  if (!db) {
    return NextResponse.json(
      {
        error:
          "FIREBASE_SERVICE_ACCOUNT_KEY is not set in Vercel Environment Variables.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as AdminActionBody;

    switch (body.action) {
      case "seed": {
        await Promise.all([
          ...SAMPLE_PRODUCTS.map((p) =>
            db.collection("products").doc(p.id).set(p, { merge: true })
          ),
          db
            .collection("settings")
            .doc("storefront")
            .set(DEFAULT_SETTINGS, { merge: true }),
          ...DEFAULT_PROMO_CODES.map((c) =>
            db.collection("promoCodes").doc(c.id).set(c, { merge: true })
          ),
        ]);
        return NextResponse.json({
          ok: true,
          seededCount: SAMPLE_PRODUCTS.length,
        });
      }

      case "upsertProduct": {
        const cleanProduct = Object.fromEntries(
          Object.entries(body.product).filter(([, v]) => v !== undefined)
        );
        await db
          .collection("products")
          .doc(body.product.id)
          .set(cleanProduct, { merge: true });
        return NextResponse.json({ ok: true });
      }

      case "deleteProduct": {
        await db.collection("products").doc(body.productId).delete();
        return NextResponse.json({ ok: true });
      }

      case "updateOrderStatus": {
        const updatePayload: Record<string, unknown> = {
          status: body.status,
        };
        if (body.status === "Refunded") {
          updatePayload.refundedAt = Date.now();
          if (body.refundReason?.trim()) {
            updatePayload.refundReason = body.refundReason.trim();
          }
        }
        await db.collection("orders").doc(body.orderId).update(updatePayload);
        return NextResponse.json({ ok: true });
      }

      case "updateSettings": {
        await db
          .collection("settings")
          .doc("storefront")
          .set(body.settings, { merge: true });
        return NextResponse.json({ ok: true });
      }

      case "upsertPromo": {
        const normalized: PromoCode = {
          ...body.promo,
          code: body.promo.code.trim().toUpperCase(),
        };
        await db
          .collection("promoCodes")
          .doc(normalized.id)
          .set(normalized, { merge: true });
        return NextResponse.json({ ok: true });
      }

      case "deletePromo": {
        await db.collection("promoCodes").doc(body.promoId).delete();
        return NextResponse.json({ ok: true });
      }

      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
  } catch (err) {
    console.error("Admin Firestore POST error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to execute admin Firestore action.",
      },
      { status: 500 }
    );
  }
}
