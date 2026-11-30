import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui";
import { UsuarioForm } from "@/components/forms/usuario-form";

export const dynamic = "force-dynamic";

function fmtDate(d: Date | null | undefined) {
  if (!d) return "—";
  return d.toLocaleDateString("es", { year: "numeric", month: "short", day: "numeric" });
}

export default async function DetalleUsuarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAuth();
  const esAdmin = session.user.role === "ADMIN";

  const { id } = await params;
  const usuario = await prisma.user.findUnique({
    where: { id },
    include: {
      asignacionesRecibidas: {
        include: { asset: true, campaign: true, entregadoPor: true },
        orderBy: { fechaEntrega: "desc" },
      },
    },
  });
  if (!usuario) notFound();

  const vigentes = usuario.asignacionesRecibidas.filter(
    (a) => a.fechaDevolucion === null
  );
  const historial = usuario.asignacionesRecibidas.filter(
    (a) => a.fechaDevolucion !== null
  );

  return (
    <div>
      <PageHeader
        title={usuario.nombre}
        description={`${usuario.email} · ${usuario.area || "Sin área"}`}
        action={
          <Link
            href="/usuarios"
            className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            ← Volver
          </Link>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <Card title="Equipos asignados actualmente">
            {vigentes.length === 0 ? (
              <EmptyState message="Este colaborador no tiene activos asignados." />
            ) : (
              <ul className="space-y-3">
                {vigentes.map((a) => (
                  <li key={a.id} className="border border-slate-200 rounded-lg p-4 text-sm">
                    <div className="flex items-center justify-between mb-1">
                      <Link
                        href={`/activos/${a.assetId}`}
                        className="font-medium text-indigo-600 hover:underline"
                      >
                        {a.asset.hostname}
                      </Link>
                      <Badge value={a.asset.categoria} />
                    </div>
                    <p className="text-slate-500">
                      {a.asset.marca} {a.asset.modelo} · Serial: {a.asset.serial}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Campaña: {a.campaign?.nombre ?? "—"} · Desde {fmtDate(a.fechaEntrega)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title={`Historial de asignaciones (${historial.length})`}>
            {historial.length === 0 ? (
              <EmptyState message="Sin devoluciones registradas." />
            ) : (
              <ul className="space-y-3">
                {historial.map((a) => (
                  <li key={a.id} className="border border-slate-200 rounded-lg p-4 text-sm">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-slate-700">
                        {a.hostnameEntrega}
                      </span>
                      <Badge value="Devuelto" variant="devuelto" />
                    </div>
                    <p className="text-xs text-slate-500">
                      {fmtDate(a.fechaEntrega)} → {fmtDate(a.fechaDevolucion)} ·{" "}
                      {a.campaign?.nombre ?? "Sin campaña"}
                    </p>
                    {a.observaciones && (
                      <p className="mt-1 text-xs text-slate-400 italic">
                        {a.observaciones}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {esAdmin && (
          <div>
            <Card title="Editar colaborador">
              <UsuarioForm
                usuarioId={usuario.id}
                esEdicion
                defaults={{
                  nombre: usuario.nombre,
                  email: usuario.email,
                  area: usuario.area,
                  activo: usuario.activo,
                  role: usuario.role,
                }}
              />
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
