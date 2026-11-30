"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { usuarioSchema } from "@/lib/validators";

export type UsuarioState = { error?: string; success?: string };

export async function crearUsuario(
  _prev: UsuarioState,
  formData: FormData
): Promise<UsuarioState> {
  await requireRole("ADMIN");

  const parsed = usuarioSchema.safeParse({
    nombre: formData.get("nombre"),
    email: formData.get("email"),
    area: formData.get("area"),
    activo: formData.get("activo") === "on" || formData.get("activo") === "true",
    role: formData.get("role"),
    password: formData.get("password") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  const data = parsed.data;

  if (!data.password) return { error: "La contraseña es obligatoria (mínimo 6 caracteres)." };

  const dup = await prisma.user.findUnique({ where: { email: data.email } });
  if (dup) return { error: `El correo ${data.email} ya está registrado.` };

  await prisma.user.create({
    data: {
      nombre: data.nombre,
      email: data.email,
      area: data.area,
      activo: data.activo,
      role: data.role,
      passwordHash: bcrypt.hashSync(data.password, 10),
    },
  });

  revalidatePath("/usuarios");
  return { success: "Usuario creado correctamente." };
}

export async function actualizarUsuario(
  _prev: UsuarioState,
  formData: FormData
): Promise<UsuarioState> {
  const session = await requireRole("ADMIN");

  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Usuario inválido." };

  const parsed = usuarioSchema.safeParse({
    nombre: formData.get("nombre"),
    email: formData.get("email"),
    area: formData.get("area"),
    activo: formData.get("activo") === "on" || formData.get("activo") === "true",
    role: formData.get("role"),
    password: formData.get("password") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  const data = parsed.data;

  const dup = await prisma.user.findFirst({
    where: { email: data.email, NOT: { id } },
  });
  if (dup) return { error: `El correo ${data.email} pertenece a otro usuario.` };

  // Evitar que el admin se degrate o desactive a sí mismo
  if (id === session.user.id && (data.role !== "ADMIN" || !data.activo)) {
    return { error: "No puede quitarse su propio rol ADMIN ni desactivar su cuenta." };
  }

  await prisma.user.update({
    where: { id },
    data: {
      nombre: data.nombre,
      email: data.email,
      area: data.area,
      activo: data.activo,
      role: data.role,
      ...(data.password
        ? { passwordHash: bcrypt.hashSync(data.password, 10) }
        : {}),
    },
  });

  revalidatePath("/usuarios");
  revalidatePath(`/usuarios/${id}`);
  return { success: "Usuario actualizado correctamente." };
}
