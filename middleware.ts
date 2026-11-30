import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

// Usa la MISMA configuración (callbacks jwt/session) para que el rol
// este disponible en req.auth al reconstruir la sesion desde el JWT.
const { auth } = NextAuth(authConfig);

// Rutas que requieren rol ADMIN o TECH (edición de activos/asignaciones)
const RUTAS_ESCRITURA = ["/activos", "/asignaciones"];
// Rutas que solo ADMIN puede administrar (catálogos)
const RUTAS_ADMIN = ["/usuarios"];

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const role = (req.auth?.user as { role?: string } | undefined)?.role ?? "VIEWER";

  // No autenticado -> login
  if (!isLoggedIn) {
    if (nextUrl.pathname !== "/login") {
      return NextResponse.redirect(new URL("/login", nextUrl));
    }
    return NextResponse.next();
  }

  // Autenticado en /login -> dashboard
  if (nextUrl.pathname === "/login") {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  const esEscritura = RUTAS_ESCRITURA.some(
    (r) => nextUrl.pathname === r || nextUrl.pathname.startsWith(r + "/")
  );
  const esAdmin = RUTAS_ADMIN.some(
    (r) => nextUrl.pathname === r || nextUrl.pathname.startsWith(r + "/")
  );

  // VIEWER intentando entrar a rutas de escritura -> dashboard
  if (esEscritura && role === "VIEWER") {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  // VIEWER intentando administrar usuarios -> dashboard
  if (esAdmin && role === "VIEWER") {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|ico)).*)"],
};
