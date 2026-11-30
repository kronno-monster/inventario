import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui";
import { DevolverButton } from "@/components/forms/devolver-button";

export const dynamic = "force-dynamic";

function fmtDate(d: Date | null | undefined) {
  if (!d) return "—";
  return d.toLocaleDateString("es", { year: "numeric", month: "short", day: "numeric" });
}

export default async function AsignacionesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireRole("ADMIN", "TECH");

  const params = await searchParams;
  const filtro = typeof params.filtro === "string" ? params.filtro : "vigentes";

  const where = filtro === "historial" ? {} : { fechaDevolucion: null };

  const asignaciones = await prisma.assignment.findMany({
    where,
    include: { asset: true, user: true, campaign: true, entregadoPor: true },
    orderBy: { fechaEntrega: "desc" },
  });

  const vigentes = asignaciones.filter((a) => a.fechaDevolucion === null);
  const historial = asignaciones.filter((a) => a.fechaDevolucion !== null);
  const lista = filtro === "historial" ? historial : vigentes;

  return (
    <div>
      <PageHeader
        title="Asignaciones"
        description={`${vigentes.length} vigente(s) · ${historial.length} en historial`}
        action={
          <Link
            href="/asignaciones/nueva"
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
          >
            + Nueva asignación
          </Link>
        }
      />

      <div className="mb-4 flex gap-2">
        <Link
          href="/asignaciones?filtro=vigentes"
          className={`rounded-md px-4 py-2 text-sm font-medium ${
            filtro !== "historial"
              ? "bg-slate-800 text-white"
              : "border border-slate-300 text-slate-600 hover:bg-slate-50"
          }`}
        >
          Vigentes
        </Link>
        <Link
          href="/asignaciones?filtro=historial"
          className={`rounded-md px-4 py-2 text-sm font-medium ${
            filtro === "historial"
              ? "bg-slate-800 text-white"
              : "border border-slate-300 text-slate-600 hover:bg-slate-50"
          }`}
        >
          Historial
        </Link>
      </div>

      <Card>
        {lista.length === 0 ? (
          <EmptyState
            message={
              filtro === "historial"
                ? "Aún no hay devoluciones registradas."
                : "No hay asignaciones vigentes."
            }
          />
        ) : (
          <div className="overflow-x-auto -mx-5 -mb-5">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-200 bg-slate-50">
                  <th className="px-5 py-3 font-medium">Activo</th>
                  <th className="px-5 py-3 font-medium">Asignado a</th>
                  <th className="px-5 py-3 font-medium">Campaña</th>
                  <th className="px-5 py-3 font-medium">Hostname entrega</th>
                  <th className="px-5 py-3 font-medium">Entregó</th>
                  <th className="px-5 py-3 font-medium">Fechas</th>
                  {filtro !== "historial" && (
                    <th className="px-5 py-3 font-medium">Acción</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lista.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <Link
                        href={`/activos/${a.assetId}`}
                        className="font-medium text-indigo-600 hover:underline"
                      >
                        {a.asset.hostname}
                      </Link>
                      <p className="text-xs text-slate-400">
                        {a.asset.marca} {a.asset.modelo}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <Link
                        href={`/usuarios/${a.userId}`}
                        className="text-slate-700 hover:underline"
                      >
                        {a.user.nombre}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {a.campaign?.nombre ?? "—"}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-600">
                      {a.hostnameEntrega}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {a.entregadoPor?.nombre ?? "—"}
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-500">
                      <span className="block">Entrega: {fmtDate(a.fechaEntrega)}</span>
                      <span className="block">
                        Devolución: {fmtDate(a.fechaDevolucion)}
                      </span>
                    </td>
                    {filtro !== "historial" && (
                      <td className="px-5 py-3">
                        <DevolverButton assignmentId={a.id} />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
