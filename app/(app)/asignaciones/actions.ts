"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { asignacionSchema, devolucionSchema } from "@/lib/validators";

export type AsignacionState = { error?: string; success?: string };

export async function crearAsignacion(
  _prev: AsignacionState,
  formData: FormData
): Promise<AsignacionState> {
  const session = await requireRole("ADMIN", "TECH");

  const parsed = asignacionSchema.safeParse({
    assetId: formData.get("assetId"),
    userId: formData.get("userId"),
    campaignId: formData.get("campaignId"),
    hostnameEntrega: formData.get("hostnameEntrega"),
    observaciones: formData.get("observaciones"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  const data = parsed.data;

  // Reglas de negocio (validación en servidor)
  const activo = await prisma.asset.findUnique({ where: { id: data.assetId } });
  if (!activo) return { error: "El activo seleccionado no existe." };
  if (activo.estado === "BAJA") return { error: "Los activos dados de BAJA no pueden asignarse." };
  if (activo.estado !== "DISPONIBLE")
    return { error: `El activo está en estado ${activo.estado}; solo se pueden asignar activos DISPONIBLES.` };

  const vigente = await prisma.assignment.findFirst({
    where: { assetId: data.assetId, fechaDevolucion: null },
  });
  if (vigente)
    return { error: "El activo ya tiene una asignación vigente. Regístre primero la devolución." };

  const usuario = await prisma.user.findUnique({ where: { id: data.userId } });
  if (!usuario || !usuario.activo) return { error: "El usuario seleccionado no existe o está inactivo." };

  if (data.campaignId) {
    const campana = await prisma.campaign.findUnique({ where: { id: data.campaignId } });
    if (!campana) return { error: "La campaña seleccionada no existe." };
    if (campana.estado === "CERRADA") return { error: "No se puede asignar a una campaña CERRADA." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.assignment.create({
        data: {
          assetId: data.assetId,
          userId: data.userId,
          campaignId: data.campaignId,
          hostnameEntrega: data.hostnameEntrega,
          entregadoPorId: session.user.id,
          observaciones: data.observaciones,
        },
      });
      await tx.asset.update({
        where: { id: data.assetId },
        data: { estado: "ASIGNADO" },
      });
    });
  } catch {
    return { error: "No se pudo registrar la asignación. Intente nuevamente." };
  }

  revalidatePath("/asignaciones");
  revalidatePath("/activos");
  revalidatePath("/");
  redirect("/asignaciones");
}

export async function registrarDevolucion(
  _prev: AsignacionState,
  formData: FormData
): Promise<AsignacionState> {
  await requireRole("ADMIN", "TECH");

  const parsed = devolucionSchema.safeParse({
    assignmentId: formData.get("assignmentId"),
    observaciones: formData.get("observaciones"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  const { assignmentId, observaciones } = parsed.data;

  const asignacion = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: { asset: true },
  });
  if (!asignacion) return { error: "La asignación no existe." };
  if (asignacion.fechaDevolucion !== null)
    return { error: "Esta asignación ya fue devuelta." };

  const estadoFinal = formData.get("estadoFinal");

  try {
    await prisma.$transaction(async (tx) => {
      await tx.assignment.update({
        where: { id: assignmentId },
        data: {
          fechaDevolucion: new Date(),
          observaciones: observaciones || asignacion.observaciones,
        },
      });
      // Al devolver, el activo vuelve a DISPONIBLE (o al estado indicado)
      await tx.asset.update({
        where: { id: asignacion.assetId },
        data: { estado: estadoFinal === "REPARACION" ? "REPARACION" : "DISPONIBLE" },
      });
    });
  } catch {
    return { error: "No se pudo registrar la devolución. Intente nuevamente." };
  }

  revalidatePath("/asignaciones");
  revalidatePath("/activos");
  revalidatePath("/");
  return { success: "Devolución registrada correctamente." };
}
