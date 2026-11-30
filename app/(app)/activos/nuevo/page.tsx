import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { Card, PageHeader } from "@/components/ui";
import { ActivoForm } from "@/components/forms/activo-form";

export const dynamic = "force-dynamic";

export default async function NuevoActivoPage() {
  await requireRole("ADMIN", "TECH");

  const vendors = await prisma.vendor.findMany({
    orderBy: { nombre: "asc" },
    select: { id: true, nombre: true },
  });

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader
        title="Nuevo activo"
        description="Registre un nuevo equipo o periférico en el inventario."
      />
      <Card>
        <ActivoForm vendors={vendors} />
      </Card>
    </div>
  );
}
