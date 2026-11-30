import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export type Role = "ADMIN" | "TECH" | "VIEWER";

export const ROLES: Role[] = ["ADMIN", "TECH", "VIEWER"];

export async function getSession() {
  const session = await auth();
  return session;
}

/**
 * Devuelve la sesión o redirige al login. Debe usarse en páginas/actions.
 */
export async function requireAuth() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return session;
}

/**
 * Requiere que el usuario tenga uno de los roles indicados.
 * En Server Actions valida el rol ANTES de tocar la base de datos.
 */
export async function requireRole(...roles: Role[]) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userRole = (session.user.role as Role) ?? "VIEWER";
  if (!roles.includes(userRole)) {
    throw new Error("No tiene permisos para realizar esta acción.");
  }
  return session;
}

export function puedeEditarActivos(role: string) {
  return role === "ADMIN" || role === "TECH";
}

export function puedeEditarCatalogos(role: string) {
  return role === "ADMIN";
}
