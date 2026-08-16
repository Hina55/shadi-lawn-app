import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

const PUBLIC_PATHS = ["/login"];

/**
 * Reverse proxies (Hostinger, and most shared/managed Node hosts) forward
 * requests to the app over an internal address, so `req.nextUrl.origin`
 * (derived from the raw Host header) can resolve to e.g. localhost instead
 * of the public domain. Prefer the standard X-Forwarded-* headers, which
 * carry the origin the visitor actually used.
 */
function getExternalOrigin(req: NextRequest): string {
  const forwardedHost = req.headers.get("x-forwarded-host");
  const forwardedProto = req.headers.get("x-forwarded-proto");
  if (forwardedHost) {
    return `${forwardedProto ?? "https"}://${forwardedHost}`;
  }
  return req.nextUrl.origin;
}

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const origin = getExternalOrigin(req);

  if (PUBLIC_PATHS.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  const session = req.auth;

  if (!session?.user) {
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname.startsWith("/admin") && session.user.role !== "SUPER_ADMIN") {
    return NextResponse.redirect(new URL("/owner", origin));
  }

  if (pathname.startsWith("/owner") && session.user.role !== "HALL_OWNER") {
    return NextResponse.redirect(new URL("/admin", origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
