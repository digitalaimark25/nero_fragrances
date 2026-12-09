import { NextRequest, NextResponse } from "next/server";
import { isStructuredAddress } from "@/lib/address";
import {
  sendResendOrderEmail,
  sendTelegramOrderAlert,
} from "@/lib/notifications";
import { Order } from "@/types/nero";

const EGYPT_MOBILE_REGEX = /^01[0125][0-9]{8}$/;

export async function POST(req: NextRequest) {
  try {
    const order = (await req.json()) as Order;

    if (!order || !order.customerName?.trim()) {
      return NextResponse.json(
        { error: "Customer name is required." },
        { status: 400 }
      );
    }

    const cleanPhone = (order.phone || "").replace(/\s+/g, "");
    if (!EGYPT_MOBILE_REGEX.test(cleanPhone)) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid 11-digit Egyptian mobile number starting with 010, 011, 012, or 015.",
        },
        { status: 400 }
      );
    }

    const trimmedEmail = order.email?.trim() || "";
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address or leave it blank." },
        { status: 400 }
      );
    }

    if (isStructuredAddress(order.address)) {
      if (
        !order.address.cityArea?.trim() ||
        !order.address.street?.trim() ||
        !order.address.building?.trim()
      ) {
        return NextResponse.json(
          { error: "City/Area, Street, and Building No. are required." },
          { status: 400 }
        );
      }
    } else if (!order.address || String(order.address).trim().length < 5) {
      return NextResponse.json(
        { error: "Delivery address is required." },
        { status: 400 }
      );
    }

    if (!order.items || order.items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const normalizedOrder: Order = {
      ...order,
      phone: cleanPhone,
      ...(trimmedEmail ? { email: trimmedEmail } : {}),
    };

    const telegramPromise = sendTelegramOrderAlert(normalizedOrder);
    const emailPromise = trimmedEmail
      ? sendResendOrderEmail(normalizedOrder)
      : Promise.resolve({ sent: false, reason: "No email provided" });

    const [telegramResult, emailResult] = await Promise.allSettled([
      telegramPromise,
      emailPromise,
    ]);

    return NextResponse.json({
      ok: true,
      orderNumber: normalizedOrder.orderNumber,
      telegram:
        telegramResult.status === "fulfilled"
          ? telegramResult.value
          : { sent: false, reason: String(telegramResult.reason) },
      email:
        emailResult.status === "fulfilled"
          ? emailResult.value
          : { sent: false, reason: String(emailResult.reason) },
    });
  } catch (err) {
    console.error("Order notification error:", err);
    return NextResponse.json(
      { error: "Failed to process order notifications." },
      { status: 500 }
    );
  }
}
