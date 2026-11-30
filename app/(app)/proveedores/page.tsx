import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { ProveedorForm } from "@/components/forms/proveedor-form";

export const dynamic = "force-dynamic";

export default async function ProveedoresPage() {
  const session = await requireAuth();
  const esAdmin = session.user.role === "ADMIN";

  const proveedores = await prisma.vendor.findMany({
    include: { activos: { select: { id: true, hostname: true, estado: true } } },
    orderBy: { nombre: "asc" },
  });

  return (
    <div>
      <PageHeader
        title="Proveedores"
        description={`${proveedores.length} proveedor(es) registrado(s)`}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-4">
          {proveedores.length === 0 ? (
            <Card>
              <EmptyState message="No hay proveedores registrados." />
            </Card>
          ) : (
            proveedores.map((p) => (
              <Card key={p.id}>
                <div className="mb-2">
                  <h3 className="font-semibold text-slate-800">{p.nombre}</h3>
                  <p className="text-sm text-slate-500">
                    {p.contacto || "Sin contacto"} · {p.telefono || "Sin teléfono"}
                  </p>
                  {p.notas && (
                    <p className="text-sm text-slate-500 mt-1 italic">{p.notas}</p>
                  )}
                </div>

                <p className="text-sm text-slate-600 mb-2">
                  <span className="font-medium">{p.activos.length}</span> activo(s)
                  asociado(s)
                  {p.activos.length > 0 && (
                    <span className="text-slate-400">
                      {" "}
                      · {p.activos.map((a) => a.hostname).join(", ")}
                    </span>
                  )}
                </p>

                {esAdmin && (
                  <details>
                    <summary className="cursor-pointer text-sm font-medium text-indigo-600 hover:underline">
                      Editar proveedor
                    </summary>
                    <div className="mt-4 border-t border-slate-100 pt-4">
                      <ProveedorForm
                        proveedorId={p.id}
                        esEdicion
                        defaults={{
                          nombre: p.nombre,
                          contacto: p.contacto,
                          telefono: p.telefono,
                          notas: p.notas,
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
            <Card title="Nuevo proveedor">
              <ProveedorForm />
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
