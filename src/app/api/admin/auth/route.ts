import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  getExpectedAdminPassword,
  isAdminAuthenticated,
  makeAdminSessionToken,
} from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  return NextResponse.json({
    authenticated: isAdminAuthenticated(req),
    usingDefaultPin: !process.env.ADMIN_PASSWORD,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { password?: string };
    const expectedPassword = getExpectedAdminPassword();

    if (!body.password || body.password !== expectedPassword) {
      return NextResponse.json(
        { error: "Invalid admin password or PIN." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set(
      ADMIN_COOKIE_NAME,
      makeAdminSessionToken(expectedPassword),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      }
    );
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to verify credentials." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(ADMIN_COOKIE_NAME);
  return response;
}
