import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui";
import { ActivoForm } from "@/components/forms/activo-form";
import { EliminarActivoButton } from "@/components/forms/eliminar-activo";

export const dynamic = "force-dynamic";

function fmtDate(d: Date | null | undefined) {
  if (!d) return "—";
  return d.toLocaleDateString("es", { year: "numeric", month: "short", day: "numeric" });
}

export default async function DetalleActivoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRole("ADMIN", "TECH");
  const role = session.user.role ?? "VIEWER";

  const { id } = await params;

  const activo = await prisma.asset.findUnique({
    where: { id },
    include: { vendor: true },
  });
  if (!activo) notFound();

  const asignaciones = await prisma.assignment.findMany({
    where: { assetId: id },
    include: { user: true, campaign: true, entregadoPor: true },
    orderBy: { fechaEntrega: "desc" },
  });

  const vendors = await prisma.vendor.findMany({
    orderBy: { nombre: "asc" },
    select: { id: true, nombre: true },
  });

  const vigente = asignaciones.find((a) => a.fechaDevolucion === null);

  return (
    <div>
      <PageHeader
        title={activo.hostname}
        description={`${activo.marca} ${activo.modelo} · Serial: ${activo.serial}`}
        action={
          <div className="flex gap-3">
            <Link
              href="/activos"
              className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
            >
              ← Volver
            </Link>
            {role === "ADMIN" && <EliminarActivoButton activoId={activo.id} />}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Datos y edición */}
        <Card title="Datos del activo">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm mb-6">
            <div>
              <dt className="text-slate-500">Estado</dt>
              <dd className="mt-1"><Badge value={activo.estado} /></dd>
            </div>
            <div>
              <dt className="text-slate-500">Categoría</dt>
              <dd className="mt-1"><Badge value={activo.categoria} /></dd>
            </div>
            <div>
              <dt className="text-slate-500">Proveedor</dt>
              <dd className="mt-1 text-slate-800">{activo.vendor?.nombre ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Garantía hasta</dt>
              <dd className="mt-1 text-slate-800">{fmtDate(activo.garantiaHasta)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Fecha de compra</dt>
              <dd className="mt-1 text-slate-800">{fmtDate(activo.fechaCompra)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Creado</dt>
              <dd className="mt-1 text-slate-800">{fmtDate(activo.createdAt)}</dd>
            </div>
            {activo.notas && (
              <div className="col-span-2">
                <dt className="text-slate-500">Notas</dt>
                <dd className="mt-1 text-slate-800">{activo.notas}</dd>
              </div>
            )}
          </dl>

          {vigente && (
            <div className="rounded-md bg-blue-50 border border-blue-200 px-4 py-3 text-sm text-blue-800 mb-6">
              <strong>Asignado actualmente</strong> a {vigente.user.nombre}
              {vigente.campaign && ` · ${vigente.campaign.nombre}`} desde{" "}
              {fmtDate(vigente.fechaEntrega)}.
              <Link href="/asignaciones" className="ml-1 underline">
                Gestionar devolución
              </Link>
            </div>
          )}

          <details>
            <summary className="cursor-pointer text-sm font-medium text-indigo-600 hover:underline">
              Editar activo
            </summary>
            <div className="mt-4 border-t border-slate-100 pt-4">
              <ActivoForm
                vendors={vendors}
                activoId={activo.id}
                esEdicion
                defaults={{
                  hostname: activo.hostname,
                  serial: activo.serial,
                  categoria: activo.categoria,
                  marca: activo.marca,
                  modelo: activo.modelo,
                  estado: activo.estado,
                  vendorId: activo.vendorId ?? "",
                  fechaCompra: activo.fechaCompra
                    ? activo.fechaCompra.toISOString().slice(0, 10)
                    : "",
                  garantiaHasta: activo.garantiaHasta
                    ? activo.garantiaHasta.toISOString().slice(0, 10)
                    : "",
                  notas: activo.notas,
                }}
              />
            </div>
          </details>
        </Card>

        {/* Historial de asignaciones */}
        <Card title={`Historial de asignaciones (${asignaciones.length})`}>
          {asignaciones.length === 0 ? (
            <EmptyState message="Este activo no tiene asignaciones registradas." />
          ) : (
            <ul className="space-y-4">
              {asignaciones.map((a) => (
                <li
                  key={a.id}
                  className="border border-slate-200 rounded-lg p-4 text-sm"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Link
                      href={`/usuarios/${a.userId}`}
                      className="font-medium text-indigo-600 hover:underline"
                    >
                      {a.user.nombre}
                    </Link>
                    <Badge
                      value={a.fechaDevolucion ? "Devuelto" : "Vigente"}
                      variant={a.fechaDevolucion ? "devuelto" : "vigente"}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-slate-500 text-xs">
                    <span>
                      Entrega: <span className="text-slate-700">{fmtDate(a.fechaEntrega)}</span>
                    </span>
                    <span>
                      Devolución:{" "}
                      <span className="text-slate-700">{fmtDate(a.fechaDevolucion)}</span>
                    </span>
                    <span>
                      Hostname entregado:{" "}
                      <span className="text-slate-700 font-mono">{a.hostnameEntrega}</span>
                    </span>
                    <span>
                      Campaña:{" "}
                      <span className="text-slate-700">{a.campaign?.nombre ?? "—"}</span>
                    </span>
                    <span>
                      Entregó:{" "}
                      <span className="text-slate-700">
                        {a.entregadoPor?.nombre ?? "—"}
                      </span>
                    </span>
                  </div>
                  {a.observaciones && (
                    <p className="mt-2 text-xs text-slate-500 italic">{a.observaciones}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
