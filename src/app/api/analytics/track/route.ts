import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore } from "@/lib/firebase-admin";
import { ActiveCartItem } from "@/types/nero";

type TrackBody =
  | {
      type: "pageview";
      visitorId: string;
      dateKey: string;
    }
  | {
      type: "syncCart";
      visitorId: string;
      items: ActiveCartItem[];
      itemCount: number;
      totalValue: number;
    }
  | {
      type: "clearCart";
      visitorId: string;
    };

export async function POST(req: NextRequest) {
  const db = getAdminFirestore();
  if (!db) {
    return NextResponse.json({ ok: true, mode: "demo" });
  }

  try {
    const body = (await req.json()) as TrackBody;
    const visitorId =
      typeof body.visitorId === "string"
        ? body.visitorId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 100)
        : "";

    if (!visitorId) {
      return NextResponse.json(
        { error: "Invalid visitorId" },
        { status: 400 }
      );
    }

    if (body.type === "pageview") {
      const dateKey =
        typeof body.dateKey === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(body.dateKey)
          ? body.dateKey
          : new Intl.DateTimeFormat("en-CA", {
              timeZone: "Africa/Cairo",
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            }).format(new Date());

      await db
        .collection("analytics_daily")
        .doc(dateKey)
        .set(
          {
            date: dateKey,
            pageViews: FieldValue.increment(1),
            visitorIds: FieldValue.arrayUnion(visitorId),
          },
          { merge: true }
        );

      return NextResponse.json({ ok: true });
    }

    if (body.type === "syncCart") {
      const items = Array.isArray(body.items)
        ? body.items.slice(0, 50).map((item) => ({
            productId: String(item.productId || "").slice(0, 120),
            name: String(item.name || "").slice(0, 160),
            price: Number(item.price) || 0,
            qty: Math.max(1, Math.min(100, Number(item.qty) || 1)),
          }))
        : [];

      const itemCount = items.reduce((sum, i) => sum + i.qty, 0);
      const totalValue = items.reduce((sum, i) => sum + i.price * i.qty, 0);

      if (items.length === 0) {
        await db.collection("active_carts").doc(visitorId).delete();
      } else {
        await db.collection("active_carts").doc(visitorId).set({
          visitorId,
          items,
          itemCount,
          totalValue,
          updatedAt: FieldValue.serverTimestamp(),
        });
      }

      return NextResponse.json({ ok: true });
    }

    if (body.type === "clearCart") {
      await db.collection("active_carts").doc(visitorId).delete();
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown event type" }, { status: 400 });
  } catch (err) {
    console.error("Analytics track error:", err);
    return NextResponse.json(
      { error: "Failed to record analytics event" },
      { status: 500 }
    );
  }
}
