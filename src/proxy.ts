import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, tokenOk } from "@/lib/blog/session";

/**
 * Login gate that runs before any admin page renders: logged out → straight to
 * /admin/login (no flash of the portal); already logged in → skip the login page.
 * Pages still call requireAdmin() themselves, so this is a fast path, not the only check.
 */
export function proxy(request: NextRequest) {
  const loggedIn = tokenOk(request.cookies.get(SESSION_COOKIE)?.value, process.env.SESSION_SECRET);
  const onLogin = request.nextUrl.pathname === "/admin/login";
  if (onLogin && loggedIn) return NextResponse.redirect(new URL("/admin", request.url));
  if (!onLogin && !loggedIn) return NextResponse.redirect(new URL("/admin/login", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*", "/expenses/:path*"] };
