import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  callbacks: {
    async authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isAdminRoute = nextUrl.pathname.startsWith("/admin");
      const isLoginPage = nextUrl.pathname === "/admin/login";
      const isForgotPassword = nextUrl.pathname === "/admin/forgot-password";

      // Allow public pages
      if (!isAdminRoute) return true;

      // Allow login and forgot password pages
      if (isLoginPage || isForgotPassword) {
        if (isLoggedIn) {
          return Response.redirect(new URL("/admin", nextUrl));
        }
        return true;
      }

      // Protect admin routes
      if (!isLoggedIn) {
        return Response.redirect(new URL("/admin/login", nextUrl));
      }

      return true;
    },
  },
  providers: [], // Credentials provider will be appended in auth.ts
} satisfies NextAuthConfig;
