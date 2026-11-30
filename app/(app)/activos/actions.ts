"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { activoSchema } from "@/lib/validators";

export type ActionState = { error?: string; success?: string };

function parseForm(formData: FormData) {
  return activoSchema.safeParse({
    hostname: formData.get("hostname"),
    serial: formData.get("serial"),
    categoria: formData.get("categoria"),
    marca: formData.get("marca"),
    modelo: formData.get("modelo"),
    estado: formData.get("estado"),
    vendorId: formData.get("vendorId"),
    fechaCompra: formData.get("fechaCompra"),
    garantiaHasta: formData.get("garantiaHasta"),
    notas: formData.get("notas"),
  });
}

export async function crearActivo(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireRole("ADMIN", "TECH");

  const parsed = parseForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const data = parsed.data;

  const dupHostname = await prisma.asset.findUnique({ where: { hostname: data.hostname } });
  if (dupHostname) return { error: `El hostname "${data.hostname}" ya existe.` };
  const dupSerial = await prisma.asset.findUnique({ where: { serial: data.serial } });
  if (dupSerial) return { error: `El serial "${data.serial}" ya existe.` };

  if (data.estado === "ASIGNADO") {
    return { error: "No puede crear un activo directamente en estado ASIGNADO. Regístrelo como DISPONIBLE y luego asígnelo." };
  }

  try {
    await prisma.asset.create({
      data: {
        hostname: data.hostname,
        serial: data.serial,
        categoria: data.categoria,
        marca: data.marca,
        modelo: data.modelo,
        estado: data.estado,
        vendorId: data.vendorId,
        fechaCompra: data.fechaCompra,
        garantiaHasta: data.garantiaHasta,
        notas: data.notas,
      },
    });
  } catch {
    return { error: "No se pudo crear el activo. Verifique los datos." };
  }

  revalidatePath("/activos");
  redirect("/activos");
}

export async function actualizarActivo(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireRole("ADMIN", "TECH");

  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Activo inválido." };

  const parsed = parseForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  const data = parsed.data;

  const actual = await prisma.asset.findUnique({ where: { id } });
  if (!actual) return { error: "El activo no existe." };

  const dupHostname = await prisma.asset.findFirst({
    where: { hostname: data.hostname, NOT: { id } },
  });
  if (dupHostname) return { error: `El hostname "${data.hostname}" ya existe en otro activo.` };
  const dupSerial = await prisma.asset.findFirst({
    where: { serial: data.serial, NOT: { id } },
  });
  if (dupSerial) return { error: `El serial "${data.serial}" ya existe en otro activo.` };

  // Reglas de negocio al cambiar estado manualmente
  if (actual.estado === "ASIGNADO" && data.estado !== "ASIGNADO") {
    const vigente = await prisma.assignment.findFirst({
      where: { assetId: id, fechaDevolucion: null },
    });
    if (vigente) {
      return { error: "El activo tiene una asignación vigente. Primero registre la devolución antes de cambiar su estado." };
    }
  }

  try {
    await prisma.asset.update({ where: { id }, data });
  } catch {
    return { error: "No se pudo actualizar el activo." };
  }

  revalidatePath("/activos");
  revalidatePath(`/activos/${id}`);
  return { success: "Activo actualizado correctamente." };
}

export async function eliminarActivo(formData: FormData): Promise<void> {
  await requireRole("ADMIN");

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const vigente = await prisma.assignment.findFirst({
    where: { assetId: id, fechaDevolucion: null },
  });
  if (vigente) {
    throw new Error("No se puede eliminar un activo con asignación vigente.");
  }

  const historial = await prisma.assignment.count({ where: { assetId: id } });
  if (historial > 0) {
    // Conservar trazabilidad: dar de baja en lugar de borrar
    await prisma.asset.update({
      where: { id },
      data: { estado: "BAJA", notas: "Dado de baja (tenía historial de asignaciones)" },
    });
    revalidatePath("/activos");
    redirect("/activos");
  }

  await prisma.asset.delete({ where: { id } });
  revalidatePath("/activos");
  redirect("/activos");
}
