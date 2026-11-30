import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { Badge, Card, EmptyState, PageHeader, StatCard } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await requireAuth();
  const role = session.user.role ?? "VIEWER";
  const puedeEscribir = role === "ADMIN" || role === "TECH";

  const [porEstado, porCategoria, vigentes, totalUsuarios, campanasActivas] =
    await Promise.all([
      prisma.asset.groupBy({ by: ["estado"], _count: { _all: true } }),
      prisma.asset.groupBy({ by: ["categoria"], _count: { _all: true } }),
      prisma.assignment.findMany({
        where: { fechaDevolucion: null },
        include: {
          asset: true,
          user: true,
          campaign: true,
        },
        orderBy: { fechaEntrega: "desc" },
        take: 10,
      }),
      prisma.user.count({ where: { activo: true } }),
      prisma.campaign.count({ where: { estado: "ACTIVA" } }),
    ]);

  const conteoEstado = (estado: string) =>
    porEstado.find((e) => e.estado === estado)?._count._all ?? 0;

  const totalActivos = porEstado.reduce((acc, e) => acc + e._count._all, 0);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description={`Bienvenido, ${session.user.name ?? ""}. Resumen general del inventario.`}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Total de activos"
          value={totalActivos}
          icon="📦"
          color="bg-indigo-100"
        />
        <StatCard
          label="Disponibles"
          value={conteoEstado("DISPONIBLE")}
          icon="✅"
          color="bg-emerald-100"
        />
        <StatCard
          label="Asignados"
          value={conteoEstado("ASIGNADO")}
          icon="🔀"
          color="bg-blue-100"
        />
        <StatCard
          label="En reparación / Baja"
          value={conteoEstado("REPARACION") + conteoEstado("BAJA")}
          icon="🛠️"
          color="bg-amber-100"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card title="Activos por categoría">
            {porCategoria.length === 0 ? (
              <EmptyState message="Sin activos registrados." />
            ) : (
              <ul className="space-y-2">
                {porCategoria.map((c) => (
                  <li key={c.categoria} className="flex items-center justify-between">
                    <Badge value={c.categoria} />
                    <span className="font-semibold text-slate-700">{c._count._all}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Resumen operativo">
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex justify-between">
                <span>Colaboradores activos</span>
                <span className="font-semibold text-slate-800">{totalUsuarios}</span>
              </li>
              <li className="flex justify-between">
                <span>Campañas activas</span>
                <span className="font-semibold text-slate-800">{campanasActivas}</span>
              </li>
              <li className="flex justify-between">
                <span>Asignaciones vigentes</span>
                <span className="font-semibold text-slate-800">
                  {vigentes.length}
                </span>
              </li>
            </ul>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card
            title="Asignaciones vigentes"
            action={
              puedeEscribir ? (
                <Link
                  href="/asignaciones/nueva"
                  className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
                >
                  + Nueva asignación
                </Link>
              ) : undefined
            }
          >
            {vigentes.length === 0 ? (
              <EmptyState message="No hay asignaciones vigentes." />
            ) : (
              <div className="overflow-x-auto -mx-5">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-slate-500 border-b border-slate-200">
                      <th className="px-5 py-2 font-medium">Activo</th>
                      <th className="px-5 py-2 font-medium">Asignado a</th>
                      <th className="px-5 py-2 font-medium">Campaña</th>
                      <th className="px-5 py-2 font-medium">Desde</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {vigentes.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50">
                        <td className="px-5 py-2.5">
                          <Link
                            href={`/activos/${a.assetId}`}
                            className="font-medium text-indigo-600 hover:underline"
                          >
                            {a.asset.hostname}
                          </Link>
                          <p className="text-xs text-slate-400">{a.asset.marca} {a.asset.modelo}</p>
                        </td>
                        <td className="px-5 py-2.5">
                          <Link
                            href={`/usuarios/${a.userId}`}
                            className="text-slate-700 hover:underline"
                          >
                            {a.user.nombre}
                          </Link>
                        </td>
                        <td className="px-5 py-2.5 text-slate-600">
                          {a.campaign?.nombre ?? "—"}
                        </td>
                        <td className="px-5 py-2.5 text-slate-500">
                          {a.fechaEntrega.toLocaleDateString("es")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
