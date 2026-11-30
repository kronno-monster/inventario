"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { proveedorSchema } from "@/lib/validators";

export type ProveedorState = { error?: string; success?: string };

export async function crearProveedor(
  _prev: ProveedorState,
  formData: FormData
): Promise<ProveedorState> {
  await requireRole("ADMIN");

  const parsed = proveedorSchema.safeParse({
    nombre: formData.get("nombre"),
    contacto: formData.get("contacto"),
    telefono: formData.get("telefono"),
    notas: formData.get("notas"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  const data = parsed.data;

  const dup = await prisma.vendor.findUnique({ where: { nombre: data.nombre } });
  if (dup) return { error: `El proveedor "${data.nombre}" ya existe.` };

  await prisma.vendor.create({ data });

  revalidatePath("/proveedores");
  return { success: "Proveedor creado correctamente." };
}

export async function actualizarProveedor(
  _prev: ProveedorState,
  formData: FormData
): Promise<ProveedorState> {
  await requireRole("ADMIN");

  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Proveedor inválido." };

  const parsed = proveedorSchema.safeParse({
    nombre: formData.get("nombre"),
    contacto: formData.get("contacto"),
    telefono: formData.get("telefono"),
    notas: formData.get("notas"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  const data = parsed.data;

  const dup = await prisma.vendor.findFirst({
    where: { nombre: data.nombre, NOT: { id } },
  });
  if (dup) return { error: `El nombre "${data.nombre}" pertenece a otro proveedor.` };

  await prisma.vendor.update({ where: { id }, data });

  revalidatePath("/proveedores");
  return { success: "Proveedor actualizado correctamente." };
}
