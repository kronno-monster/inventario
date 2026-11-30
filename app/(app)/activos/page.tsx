import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function ActivosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireAuth();
  const puedeEscribir =
    session.user.role === "ADMIN" || session.user.role === "TECH";

  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const categoria = typeof params.categoria === "string" ? params.categoria : "";
  const estado = typeof params.estado === "string" ? params.estado : "";
  const vendorId = typeof params.vendor === "string" ? params.vendor : "";

  const where: Prisma.AssetWhereInput = {
    AND: [
      q
        ? {
            OR: [
              { hostname: { contains: q } },
              { serial: { contains: q } },
              { marca: { contains: q } },
              { modelo: { contains: q } },
            ],
          }
        : {},
      categoria ? { categoria } : {},
      estado ? { estado } : {},
      vendorId ? { vendorId } : {},
    ],
  };

  const [activos, vendors, asignacionesVigentes] = await Promise.all([
    prisma.asset.findMany({
      where,
      include: { vendor: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.vendor.findMany({ orderBy: { nombre: "asc" } }),
    prisma.assignment.findMany({
      where: { fechaDevolucion: null },
      include: { user: true, campaign: true },
    }),
  ]);

  const asignadoA = new Map(asignacionesVigentes.map((a) => [a.assetId, a]));

  const buildHref = (overrides: Record<string, string>) => {
    const sp = new URLSearchParams();
    const base: Record<string, string> = {
      q,
      categoria,
      estado,
      vendor: vendorId,
      ...overrides,
    };
    for (const [k, v] of Object.entries(base)) {
      if (v) sp.set(k, v);
    }
    const qs = sp.toString();
    return qs ? `/activos?${qs}` : "/activos";
  };

  return (
    <div>
      <PageHeader
        title="Activos"
        description={`${activos.length} activo(s) encontrado(s)`}
        action={
          puedeEscribir ? (
            <Link
              href="/activos/nuevo"
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
            >
              + Nuevo activo
            </Link>
          ) : undefined
        }
      />

      <Card>
        {/* Buscador y filtros */}
        <form method="get" className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-5">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Buscar por hostname, serial, marca..."
            className="md:col-span-2 rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select
            name="categoria"
            defaultValue={categoria}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="">Todas las categorías</option>
            {["EQUIPO", "DIADEMA", "PERIFERICO", "PROVEEDOR", "OTRO"].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            name="estado"
            defaultValue={estado}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="">Todos los estados</option>
            {["DISPONIBLE", "ASIGNADO", "REPARACION", "BAJA"].map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
          <select
            name="vendor"
            defaultValue={vendorId}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="">Todos los proveedores</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.nombre}
              </option>
            ))}
          </select>
          <div className="md:col-span-5 flex gap-2">
            <button
              type="submit"
              className="rounded-md bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
            >
              Filtrar
            </button>
            <Link
              href="/activos"
              className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
            >
              Limpiar
            </Link>
          </div>
        </form>

        {activos.length === 0 ? (
          <EmptyState message="No se encontraron activos con los criterios indicados." />
        ) : (
          <div className="overflow-x-auto -mx-5 -mb-5">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-200 bg-slate-50">
                  <th className="px-5 py-3 font-medium">Hostname</th>
                  <th className="px-5 py-3 font-medium">Serial</th>
                  <th className="px-5 py-3 font-medium">Categoría</th>
                  <th className="px-5 py-3 font-medium">Marca / Modelo</th>
                  <th className="px-5 py-3 font-medium">Estado</th>
                  <th className="px-5 py-3 font-medium">Asignado a</th>
                  <th className="px-5 py-3 font-medium">Proveedor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activos.map((a) => {
                  const asig = asignadoA.get(a.id);
                  return (
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <Link
                          href={`/activos/${a.id}`}
                          className="font-medium text-indigo-600 hover:underline"
                        >
                          {a.hostname}
                        </Link>
                      </td>
                      <td className="px-5 py-3 text-slate-500 font-mono text-xs">
                        {a.serial}
                      </td>
                      <td className="px-5 py-3">
                        <Badge value={a.categoria} />
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {a.marca} {a.modelo}
                      </td>
                      <td className="px-5 py-3">
                        <Badge value={a.estado} />
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {asig ? (
                          <span>
                            {asig.user.nombre}
                            {asig.campaign && (
                              <span className="block text-xs text-slate-400">
                                {asig.campaign.nombre}
                              </span>
                            )}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {a.vendor?.nombre ?? "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <p className="mt-3 text-xs text-slate-400">
        Filtros activos: {q ? `"${q}" ` : ""}
        {categoria ? `${categoria} ` : ""}
        {estado ? `${estado} ` : ""}
        {vendorId ? vendors.find((v) => v.id === vendorId)?.nombre : ""}
        {!q && !categoria && !estado && !vendorId && "ninguno"}
      </p>
    </div>
  );
}
