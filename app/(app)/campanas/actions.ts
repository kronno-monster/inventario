"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { campanaSchema } from "@/lib/validators";

export type CampanaState = { error?: string; success?: string };

export async function crearCampana(
  _prev: CampanaState,
  formData: FormData
): Promise<CampanaState> {
  await requireRole("ADMIN");

  const parsed = campanaSchema.safeParse({
    nombre: formData.get("nombre"),
    cliente: formData.get("cliente"),
    estado: formData.get("estado"),
    fechaInicio: formData.get("fechaInicio"),
    fechaFin: formData.get("fechaFin"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  const data = parsed.data;

  const dup = await prisma.campaign.findUnique({ where: { nombre: data.nombre } });
  if (dup) return { error: `La campaña "${data.nombre}" ya existe.` };

  await prisma.campaign.create({ data });

  revalidatePath("/campanas");
  return { success: "Campaña creada correctamente." };
}

export async function actualizarCampana(
  _prev: CampanaState,
  formData: FormData
): Promise<CampanaState> {
  await requireRole("ADMIN");

  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Campaña inválida." };

  const parsed = campanaSchema.safeParse({
    nombre: formData.get("nombre"),
    cliente: formData.get("cliente"),
    estado: formData.get("estado"),
    fechaInicio: formData.get("fechaInicio"),
    fechaFin: formData.get("fechaFin"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  const data = parsed.data;

  const dup = await prisma.campaign.findFirst({
    where: { nombre: data.nombre, NOT: { id } },
  });
  if (dup) return { error: `El nombre "${data.nombre}" pertenece a otra campaña.` };

  await prisma.campaign.update({ where: { id }, data });

  revalidatePath("/campanas");
  return { success: "Campaña actualizada correctamente." };
}
