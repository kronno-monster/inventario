import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui";
import { UsuarioForm } from "@/components/forms/usuario-form";

export const dynamic = "force-dynamic";

export default async function UsuariosPage() {
  const session = await requireAuth();
  const esAdmin = session.user.role === "ADMIN";

  const usuarios = await prisma.user.findMany({
    orderBy: { nombre: "asc" },
    include: {
      asignacionesRecibidas: {
        where: { fechaDevolucion: null },
        include: { asset: true, campaign: true },
      },
    },
  });

  return (
    <div>
      <PageHeader
        title="Usuarios"
        description={`${usuarios.length} colaborador(es) registrado(s)`}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <Card title="Catálogo de colaboradores">
            {usuarios.length === 0 ? (
              <EmptyState message="No hay colaboradores registrados." />
            ) : (
              <div className="overflow-x-auto -mx-5 -mb-5">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-slate-500 border-b border-slate-200 bg-slate-50">
                      <th className="px-5 py-3 font-medium">Nombre</th>
                      <th className="px-5 py-3 font-medium">Área</th>
                      <th className="px-5 py-3 font-medium">Rol</th>
                      <th className="px-5 py-3 font-medium">Activos asignados</th>
                      <th className="px-5 py-3 font-medium">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {usuarios.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3">
                          <Link
                            href={`/usuarios/${u.id}`}
                            className="font-medium text-indigo-600 hover:underline"
                          >
                            {u.nombre}
                          </Link>
                          <p className="text-xs text-slate-400">{u.email}</p>
                        </td>
                        <td className="px-5 py-3 text-slate-600">{u.area || "—"}</td>
                        <td className="px-5 py-3">
                          <Badge value={u.role} />
                        </td>
                        <td className="px-5 py-3">
                          {u.asignacionesRecibidas.length === 0 ? (
                            <span className="text-slate-400">—</span>
                          ) : (
                            <div className="space-y-0.5">
                              {u.asignacionesRecibidas.map((a) => (
                                <p key={a.id} className="text-xs text-slate-600">
                                  <Link
                                    href={`/activos/${a.assetId}`}
                                    className="hover:underline"
                                  >
                                    {a.asset.hostname}
                                  </Link>
                                  {a.campaign && (
                                    <span className="text-slate-400">
                                      {" "}· {a.campaign.nombre}
                                    </span>
                                  )}
                                </p>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3">
                          {u.activo ? (
                            <Badge value="Activo" variant="ACTIVA" />
                          ) : (
                            <Badge value="Inactivo" variant="CERRADA" />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {esAdmin && (
          <div>
            <Card title="Nuevo colaborador">
              <UsuarioForm />
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
