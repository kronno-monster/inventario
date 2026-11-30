import type { NextAuthConfig } from "next-auth";

/**
 * Configuración compartida de autenticación (edge-safe).
 * No incluye Prisma ni bcrypt para poder usarse en middleware (Edge Runtime).
 * El provider de credenciales se agrega en lib/auth.ts.
 */
export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  trustHost: true,
  providers: [], // se completan en lib/auth.ts
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role ?? "VIEWER";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.sub ?? "");
        session.user.role = (token.role as string) ?? "VIEWER";
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
