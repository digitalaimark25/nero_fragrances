import crypto from "crypto";
import { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "nero_admin_session";

export function getExpectedAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "nero2026";
}

export function makeAdminSessionToken(password: string): string {
  return crypto
    .createHmac("sha256", `nero-admin-${password}`)
    .update("authorized-atelier")
    .digest("hex");
}

export function isAdminAuthenticated(req: NextRequest): boolean {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;
  return token === makeAdminSessionToken(getExpectedAdminPassword());
}
