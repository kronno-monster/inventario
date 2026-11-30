import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { Card, PageHeader } from "@/components/ui";
import { AsignacionForm } from "@/components/forms/asignacion-form";

export const dynamic = "force-dynamic";

export default async function NuevaAsignacionPage() {
  await requireRole("ADMIN", "TECH");

  const [activos, usuarios, campanas] = await Promise.all([
    prisma.asset.findMany({
      where: { estado: "DISPONIBLE" },
      select: {
        id: true,
        hostname: true,
        serial: true,
        categoria: true,
        marca: true,
        modelo: true,
      },
      orderBy: { hostname: "asc" },
    }),
    prisma.user.findMany({
      where: { activo: true },
      select: { id: true, nombre: true, area: true },
      orderBy: { nombre: "asc" },
    }),
    prisma.campaign.findMany({
      where: { estado: "ACTIVA" },
      select: { id: true, nombre: true, cliente: true },
      orderBy: { nombre: "asc" },
    }),
  ]);

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="Nueva asignación"
        description="Registre la entrega de un activo a un colaborador."
      />
      <Card>
        {activos.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No hay activos en estado DISPONIBLE para asignar.
          </p>
        ) : (
          <AsignacionForm
            activos={activos}
            usuarios={usuarios}
            campanas={campanas}
          />
        )}
      </Card>
    </div>
  );
}
