import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui";
import { CampanaForm } from "@/components/forms/campana-form";

export const dynamic = "force-dynamic";

function fmtDate(d: Date | null | undefined) {
  if (!d) return "—";
  return d.toLocaleDateString("es", { year: "numeric", month: "short", day: "numeric" });
}

export default async function CampanasPage() {
  const session = await requireAuth();
  const esAdmin = session.user.role === "ADMIN";

  const campanas = await prisma.campaign.findMany({
    include: {
      asignaciones: { where: { fechaDevolucion: null }, include: { user: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <PageHeader
        title="Campañas"
        description={`${campanas.length} campaña(s) registrada(s)`}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-4">
          {campanas.length === 0 ? (
            <Card>
              <EmptyState message="No hay campañas registradas." />
            </Card>
          ) : (
            campanas.map((c) => (
              <Card key={c.id}>
                <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-semibold text-slate-800">{c.nombre}</h3>
                    <p className="text-sm text-slate-500">
                      {c.cliente || "Sin cliente"} · {fmtDate(c.fechaInicio)} →{" "}
                      {fmtDate(c.fechaFin)}
                    </p>
                  </div>
                  <Badge value={c.estado} />
                </div>
                <p className="text-sm text-slate-600">
                  <span className="font-medium">{c.asignaciones.length}</span>{" "}
                  asignación(es) vigente(s)
                  {c.asignaciones.length > 0 && (
                    <span className="text-slate-400">
                      {" "}
                      · {c.asignaciones.map((a) => a.user.nombre).join(", ")}
                    </span>
                  )}
                </p>

                {esAdmin && (
                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm font-medium text-indigo-600 hover:underline">
                      Editar campaña
                    </summary>
                    <div className="mt-4 border-t border-slate-100 pt-4">
                      <CampanaForm
                        campanaId={c.id}
                        esEdicion
                        defaults={{
                          nombre: c.nombre,
                          cliente: c.cliente,
                          estado: c.estado,
                          fechaInicio: c.fechaInicio
                            ? c.fechaInicio.toISOString().slice(0, 10)
                            : "",
                          fechaFin: c.fechaFin
                            ? c.fechaFin.toISOString().slice(0, 10)
                            : "",
                        }}
                      />
                    </div>
                  </details>
                )}
              </Card>
            ))
          )}
        </div>

        {esAdmin && (
          <div>
            <Card title="Nueva campaña">
              <CampanaForm />
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
