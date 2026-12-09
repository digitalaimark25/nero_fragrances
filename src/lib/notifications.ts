import { Resend } from "resend";
import { formatAddressLine, isStructuredAddress } from "@/lib/address";
import { Order } from "@/types/nero";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendTelegramOrderAlert(
  order: Order
): Promise<{ sent: boolean; reason?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId || token === "your_telegram_bot_token") {
    return { sent: false, reason: "Telegram credentials not configured" };
  }

  const itemLines = order.items
    .map((item) => {
      const bundleInfo =
        item.bundleSelections && item.bundleSelections.length > 0
          ? ` (${item.bundleSelections.join(", ")})`
          : "";
      return `• <b>${escapeHtml(item.name)}</b> — ${escapeHtml(
        item.size
      )}${escapeHtml(bundleInfo)} × ${item.quantity} = ${
        item.unitPrice * item.quantity
      } EGP`;
    })
    .join("\n");

  const addressLines = isStructuredAddress(order.address)
    ? [
        `<b>City / Area:</b> ${escapeHtml(order.address.cityArea)}`,
        `<b>Street:</b> ${escapeHtml(order.address.street)}`,
        `<b>Building:</b> ${escapeHtml(order.address.building)}`,
        order.address.floorApt
          ? `<b>Floor &amp; Apt:</b> ${escapeHtml(order.address.floorApt)}`
          : null,
        order.address.landmark
          ? `<b>Landmark:</b> ${escapeHtml(order.address.landmark)}`
          : null,
      ]
        .filter(Boolean)
        .join("\n")
    : `<b>Address:</b> ${escapeHtml(String(order.address || ""))}`;

  const text = [
    `🕯️ <b>NEW NERO FRAGRANCES ORDER</b>`,
    `━━━━━━━━━━━━━━━━━━`,
    `<b>Order ID:</b> <code>${escapeHtml(order.orderNumber)}</code>`,
    `<b>Customer:</b> ${escapeHtml(order.customerName)}`,
    `<b>Mobile:</b> <code>${escapeHtml(order.phone)}</code>`,
    order.email ? `<b>Email:</b> ${escapeHtml(order.email)}` : null,
    `<b>Governorate:</b> ${escapeHtml(order.governorate)}`,
    addressLines,
    ``,
    `<b>Items:</b>`,
    itemLines,
    ``,
    `<b>Subtotal:</b> ${order.subtotal.toLocaleString()} EGP`,
    order.discount > 0
      ? `<b>Discount (${escapeHtml(order.promoCode || "PROMO")}):</b> -${order.discount.toLocaleString()} EGP`
      : null,
    `<b>Shipping:</b> ${order.shippingFee.toLocaleString()} EGP`,
    `<b>TOTAL:</b> <b>${order.total.toLocaleString()} EGP</b>`,
    ``,
    `<b>Payment:</b> ${escapeHtml(order.paymentMethod)}${
      order.paymentReference
        ? ` (Ref: ${escapeHtml(order.paymentReference)})`
        : ""
    }`,
    order.isGift
      ? `🎁 <b>Gift Note:</b> "${escapeHtml(order.giftNote || "Send as gift")}"`
      : null,
  ]
    .filter(Boolean)
    .join("\n");

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Telegram API error (${res.status}): ${errText}`);
  }

  return { sent: true };
}

export function buildOrderConfirmationHtml(order: Order): string {
  const rowsHtml = order.items
    .map((item) => {
      const bundleNote =
        item.bundleSelections && item.bundleSelections.length > 0
          ? `<div style="font-size:12px;color:#6E675F;margin-top:3px;">Vials: ${escapeHtml(
              item.bundleSelections.join(" • ")
            )}</div>`
          : "";
      return `
        <tr>
          <td style="padding:14px 0;border-bottom:1px solid #E2DBD0;">
            <div style="font-size:15px;font-weight:600;color:#1C1917;">${escapeHtml(
              item.name
            )}</div>
            <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#6E675F;margin-top:2px;">
              ${escapeHtml(item.size)} × ${item.quantity}
            </div>
            ${bundleNote}
          </td>
          <td align="right" style="padding:14px 0;border-bottom:1px solid #E2DBD0;font-size:15px;font-weight:600;color:#1C1917;white-space:nowrap;">
            ${(item.unitPrice * item.quantity).toLocaleString()} EGP
          </td>
        </tr>
      `;
    })
    .join("");

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Nero Fragrances — Order ${escapeHtml(order.orderNumber)}</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF7F2;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#1C1917;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF7F2;padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E6DFD3;border-radius:16px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td align="center" style="background-color:#1C1917;padding:32px 24px;">
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:34px;font-style:italic;letter-spacing:0.04em;color:#FAF7F2;line-height:1;">
                Nero
              </div>
              <div style="font-size:10px;letter-spacing:0.35em;text-transform:uppercase;color:#C5A059;margin-top:6px;">
                FRAGRANCES • EXTRAIT DE PARFUM
              </div>
            </td>
          </tr>

          <!-- Hero Message -->
          <tr>
            <td style="padding:32px 28px 20px 28px;">
              <div style="font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#C5A059;font-weight:700;">
                ORDER CONFIRMED
              </div>
              <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:500;margin:8px 0 12px 0;color:#1C1917;">
                Thank you, ${escapeHtml(order.customerName.split(" ")[0])}.
              </h1>
              <p style="font-size:15px;line-height:1.6;color:#57514B;margin:0;">
                Your handcrafted Nero Extrait de Parfum order has been received by our Cairo atelier. Each bottle is packed by hand and includes a complimentary sample vial.
              </p>
            </td>
          </tr>

          <!-- Order Badge -->
          <tr>
            <td style="padding:0 28px 24px 28px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#EFEAE2;border-radius:12px;padding:16px 20px;">
                <tr>
                  <td>
                    <div style="font-size:11px;letter-spacing:0.15em;text-transform:uppercase;color:#6E675F;">Order Reference</div>
                    <div style="font-size:18px;font-weight:700;color:#1C1917;margin-top:2px;">${escapeHtml(
                      order.orderNumber
                    )}</div>
                  </td>
                  <td align="right">
                    <div style="font-size:11px;letter-spacing:0.15em;text-transform:uppercase;color:#6E675F;">Payment Method</div>
                    <div style="font-size:14px;font-weight:600;color:#1C1917;margin-top:2px;">${escapeHtml(
                      order.paymentMethod
                    )}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Line Items -->
          <tr>
            <td style="padding:0 28px;">
              <div style="font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#6E675F;font-weight:700;padding-bottom:8px;border-bottom:1px solid #1C1917;">
                Your Selection
              </div>
              <table width="100%" cellpadding="0" cellspacing="0">
                ${rowsHtml}
              </table>
            </td>
          </tr>

          <!-- Totals -->
          <tr>
            <td style="padding:20px 28px 24px 28px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;color:#57514B;">
                <tr>
                  <td style="padding:4px 0;">Subtotal</td>
                  <td align="right" style="padding:4px 0;">${order.subtotal.toLocaleString()} EGP</td>
                </tr>
                ${
                  order.discount > 0
                    ? `<tr>
                        <td style="padding:4px 0;color:#8C6D2E;">Promo (${escapeHtml(
                          order.promoCode || ""
                        )})</td>
                        <td align="right" style="padding:4px 0;color:#8C6D2E;">-${order.discount.toLocaleString()} EGP</td>
                      </tr>`
                    : ""
                }
                <tr>
                  <td style="padding:4px 0;">Shipping (${escapeHtml(
                    order.governorate
                  )})</td>
                  <td align="right" style="padding:4px 0;">${order.shippingFee.toLocaleString()} EGP</td>
                </tr>
                <tr>
                  <td style="padding:12px 0 0 0;border-top:1px solid #E2DBD0;font-size:17px;font-weight:700;color:#1C1917;">Total</td>
                  <td align="right" style="padding:12px 0 0 0;border-top:1px solid #E2DBD0;font-size:17px;font-weight:700;color:#1C1917;">${order.total.toLocaleString()} EGP</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Delivery Details -->
          <tr>
            <td style="padding:0 28px 28px 28px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF7F2;border:1px solid #E6DFD3;border-radius:12px;padding:16px 20px;">
                <tr>
                  <td>
                    <div style="font-size:11px;letter-spacing:0.15em;text-transform:uppercase;color:#6E675F;margin-bottom:6px;">
                      Delivery Destination
                    </div>
                    <div style="font-size:14px;font-weight:600;color:#1C1917;">${escapeHtml(
                      order.customerName
                    )} • ${escapeHtml(order.phone)}</div>
                    <div style="font-size:14px;color:#57514B;margin-top:4px;line-height:1.5;">
                      ${escapeHtml(formatAddressLine(order.address))}, ${escapeHtml(
    order.governorate
  )}, Egypt
                    </div>
                    ${
                      order.isGift
                        ? `<div style="margin-top:10px;padding-top:10px;border-top:1px dashed #D8CFC0;font-size:13px;color:#1C1917;">
                             <strong>Gift Note:</strong> "${escapeHtml(
                               order.giftNote || "Wrapped as a luxury gift"
                             )}"
                           </div>`
                        : ""
                    }
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="background-color:#EFEAE2;padding:20px 24px;font-size:12px;color:#6E675F;line-height:1.6;">
              Estimated Delivery: 1–3 business days across Cairo &amp; Giza, 2–4 days across Egypt.<br />
              Need anything? Reply directly to this email or DM <strong>@nerofragrances</strong> on Instagram.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

export async function sendResendOrderEmail(
  order: Order
): Promise<{ sent: boolean; reason?: string }> {
  const toEmail = order.email?.trim();
  if (!toEmail) {
    return { sent: false, reason: "No customer email provided" };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "Nero Fragrances <orders@nerofragrance.com>";

  if (!apiKey || apiKey === "re_your_resend_api_key") {
    return { sent: false, reason: "Resend API key not configured" };
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: fromEmail,
    to: [toEmail],
    subject: `Order Confirmed ${order.orderNumber} — Nero Fragrances`,
    html: buildOrderConfirmationHtml(order),
  });

  if (error) {
    throw new Error(`Resend error: ${error.message}`);
  }

  return { sent: true };
}

export function buildOrderDispatchedHtml(order: Order): string {
  const rowsHtml = order.items
    .map((item) => {
      const bundleNote =
        item.bundleSelections && item.bundleSelections.length > 0
          ? `<div style="font-size:12px;color:#6E675F;margin-top:3px;">Vials: ${escapeHtml(
              item.bundleSelections.join(" • ")
            )}</div>`
          : "";
      return `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #E2DBD0;">
            <div style="font-size:15px;font-weight:600;color:#1C1917;">${escapeHtml(
              item.name
            )}</div>
            <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#6E675F;margin-top:2px;">
              ${escapeHtml(item.size)} × ${item.quantity}
            </div>
            ${bundleNote}
          </td>
          <td align="right" style="padding:12px 0;border-bottom:1px solid #E2DBD0;font-size:15px;font-weight:600;color:#1C1917;white-space:nowrap;">
            ${(item.unitPrice * item.quantity).toLocaleString()} EGP
          </td>
        </tr>
      `;
    })
    .join("");

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your Order is On Its Way — ${escapeHtml(order.orderNumber)}</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF7F2;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#1C1917;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF7F2;padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E6DFD3;border-radius:16px;overflow:hidden;">
          <!-- Centered Brand Header -->
          <tr>
            <td align="center" style="background-color:#FAF7F2;padding:30px 24px 22px 24px;border-bottom:1px solid #EFEAE2;">
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:36px;font-style:italic;letter-spacing:0.04em;color:#1C1917;line-height:1;">
                Nero
              </div>
              <div style="font-size:10px;letter-spacing:0.35em;text-transform:uppercase;color:#C5A059;font-weight:700;margin-top:6px;">
                FRAGRANCES
              </div>
            </td>
          </tr>

          <!-- Editorial Title & Gold Divider -->
          <tr>
            <td style="padding:32px 28px 18px 28px;text-align:center;">
              <div style="font-size:11px;letter-spacing:0.24em;text-transform:uppercase;color:#C5A059;font-weight:700;">
                DISPATCHED • ORDER ${escapeHtml(order.orderNumber)}
              </div>
              <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:32px;font-weight:500;margin:10px 0 14px 0;color:#1C1917;line-height:1.15;">
                Your Order is On Its Way
              </h1>
              <div style="width:64px;height:2px;background-color:#C5A059;margin:0 auto 18px auto;"></div>
              <p style="font-size:15px;line-height:1.65;color:#57514B;margin:0;">
                Hello ${escapeHtml(
                  order.customerName.split(" ")[0]
                )}, your handcrafted Nero Extrait de Parfum has left our Cairo atelier and is now with our courier partner.
              </p>
            </td>
          </tr>

          <!-- Order Summary -->
          <tr>
            <td style="padding:8px 28px 0 28px;">
              <div style="font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#6E675F;font-weight:700;padding-bottom:8px;border-bottom:1px solid #1C1917;">
                Order Summary
              </div>
              <table width="100%" cellpadding="0" cellspacing="0">
                ${rowsHtml}
              </table>
            </td>
          </tr>

          <!-- Total & Payment -->
          <tr>
            <td style="padding:18px 28px 24px 28px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#EFEAE2;border-radius:12px;padding:14px 18px;font-size:14px;">
                <tr>
                  <td style="color:#57514B;">Payment Method</td>
                  <td align="right" style="font-weight:600;color:#1C1917;">${escapeHtml(
                    order.paymentMethod
                  )}</td>
                </tr>
                <tr>
                  <td style="padding-top:8px;font-weight:700;color:#1C1917;font-size:16px;">Total</td>
                  <td align="right" style="padding-top:8px;font-weight:700;color:#1C1917;font-size:16px;">${order.total.toLocaleString()} EGP</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Structured Delivery Address -->
          <tr>
            <td style="padding:0 28px 28px 28px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF7F2;border:1px solid #E6DFD3;border-radius:12px;padding:16px 20px;">
                <tr>
                  <td>
                    <div style="font-size:11px;letter-spacing:0.15em;text-transform:uppercase;color:#C5A059;font-weight:700;margin-bottom:6px;">
                      Delivering To
                    </div>
                    <div style="font-size:14px;font-weight:600;color:#1C1917;">
                      ${escapeHtml(order.customerName)} • ${escapeHtml(
    order.phone
  )}
                    </div>
                    <div style="font-size:14px;color:#57514B;margin-top:4px;line-height:1.5;">
                      ${escapeHtml(
                        formatAddressLine(order.address)
                      )}, ${escapeHtml(order.governorate)}, Egypt
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Subtle Footer -->
          <tr>
            <td align="center" style="background-color:#EFEAE2;padding:20px 24px;font-size:12px;color:#6E675F;line-height:1.6;">
              Our courier will call <strong>${escapeHtml(
                order.phone
              )}</strong> prior to arrival.<br />
              Questions? Reply to this email or DM <strong>@nerofragrances</strong> on Instagram.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

export async function sendResendDispatchedEmail(
  order: Order
): Promise<{ sent: boolean; reason?: string }> {
  const toEmail = order.email?.trim();
  if (!toEmail) {
    return { sent: false, reason: "No customer email provided" };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "Nero Fragrances <orders@nerofragrance.com>";

  if (!apiKey || apiKey === "re_your_resend_api_key") {
    return { sent: false, reason: "Resend API key not configured" };
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: fromEmail,
    to: [toEmail],
    subject: `Your Order is On Its Way (${order.orderNumber}) — Nero Fragrances`,
    html: buildOrderDispatchedHtml(order),
  });

  if (error) {
    throw new Error(`Resend error: ${error.message}`);
  }

  return { sent: true };
}
