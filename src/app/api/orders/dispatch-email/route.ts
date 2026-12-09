import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { sendResendDispatchedEmail } from "@/lib/notifications";
import { Order } from "@/types/nero";

export async function POST(req: NextRequest) {
  if (!isAdminAuthenticated(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { order?: Order };
    const order = body?.order;

    if (!order || !order.orderNumber) {
      return NextResponse.json(
        { error: "Order payload is required." },
        { status: 400 }
      );
    }

    if (!order.email?.trim()) {
      return NextResponse.json({
        ok: true,
        sent: false,
        reason: "Customer did not provide an email address.",
      });
    }

    const result = await sendResendDispatchedEmail(order);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("Dispatch email error:", err);
    return NextResponse.json({
      ok: true,
      sent: false,
      reason:
        err instanceof Error ? err.message : "Failed to send dispatch email.",
    });
  }
}
