// ============================================================================
// Next.js Middleware
// ============================================================================
// Delegates to Auth.js for route protection. Admin routes are protected
// except for login and forgot-password pages.
// ============================================================================

import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

export function middleware(req: any) {
  return auth(req);
}

export const config = {
  matcher: [
    // Protect admin routes
    "/admin/:path*",
    // Skip static files and API routes that don't need protection
    "/((?!api/auth|_next/static|_next/image|favicon.ico|uploads).*)",
  ],
};
