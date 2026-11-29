import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE } from "@/lib/support-admin/backend";

/**
 * Staff pages need a support sign-in. This only checks the cookie is there;
 * each page checks it with the API, so an ended account stops at once.
 */
export function proxy(request: NextRequest) {
  if (!request.cookies.get(SESSION_COOKIE)?.value) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/((?!login).*)"],
};
