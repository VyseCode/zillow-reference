import { jwtVerify } from "jose";
import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "zr_session";
const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "dev-only-secret-change-me-before-deploying",
);

const PROTECTED = [
  "/dashboard",
  "/favorites",
  "/saved-searches",
  "/inquiries",
  "/sell",
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected =
    PROTECTED.some((path) => pathname === path || pathname.startsWith(`${path}/`)) ||
    /^\/properties\/[^/]+\/edit\/?$/.test(pathname);

  if (!isProtected) return NextResponse.next();

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url), 307);
  }

  try {
    const { payload } = await jwtVerify(token, secret);
    if (!payload.sub) throw new Error("Missing subject");
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/login", request.url), 307);
  }
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/favorites/:path*",
    "/saved-searches/:path*",
    "/inquiries/:path*",
    "/sell/:path*",
    "/properties/:path*",
  ],
};
