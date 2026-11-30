"use client";

import { useActionState, useMemo, useState } from "react";
import {
  crearAsignacion,
  type AsignacionState,
} from "@/app/(app)/asignaciones/actions";

type ActivoDisponible = {
  id: string;
  hostname: string;
  serial: string;
  categoria: string;
  marca: string;
  modelo: string;
};
type UsuarioOpt = { id: string; nombre: string; area: string };
type CampanaOpt = { id: string; nombre: string; cliente: string };

const initialState: AsignacionState = {};

const inputCls =
  "w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500";
const labelCls = "block text-sm font-medium text-slate-700 mb-1";

export function AsignacionForm({
  activos,
  usuarios,
  campanas,
}: {
  activos: ActivoDisponible[];
  usuarios: UsuarioOpt[];
  campanas: CampanaOpt[];
}) {
  const [state, formAction, pending] = useActionState(
    crearAsignacion,
    initialState
  );

  const [busqueda, setBusqueda] = useState("");
  const [activoSel, setActivoSel] = useState<ActivoDisponible | null>(null);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return activos.slice(0, 20);
    return activos
      .filter(
        (a) =>
          a.hostname.toLowerCase().includes(q) ||
          a.serial.toLowerCase().includes(q) ||
          `${a.marca} ${a.modelo}`.toLowerCase().includes(q)
      )
      .slice(0, 20);
  }, [activos, busqueda]);

  return (
    <form action={formAction} className="space-y-5">
      {state.error && (
        <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      {/* Selección de activo */}
      <div>
        <label className={labelCls}>1. Seleccione el activo disponible *</label>
        {activoSel ? (
          <div className="flex items-center justify-between rounded-md border border-indigo-200 bg-indigo-50 px-4 py-3">
            <input type="hidden" name="assetId" value={activoSel.id} />
            <div className="text-sm">
              <span className="font-semibold text-slate-800">
                {activoSel.hostname}
              </span>
              <span className="text-slate-500">
                {" "}
                · {activoSel.marca} {activoSel.modelo} · {activoSel.serial}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActivoSel(null)}
              className="text-xs text-indigo-600 hover:underline"
            >
              Cambiar
            </button>
          </div>
        ) : (
          <div>
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por hostname o serial..."
              className={inputCls + " mb-2"}
            />
            <div className="max-h-56 overflow-y-auto rounded-md border border-slate-200 divide-y divide-slate-100">
              {filtrados.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-slate-400">
                  No hay activos disponibles que coincidan.
                </p>
              ) : (
                filtrados.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setActivoSel(a)}
                    className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-indigo-50 transition-colors"
                  >
                    <span>
                      <span className="font-medium text-slate-800">{a.hostname}</span>
                      <span className="text-slate-400"> · {a.serial}</span>
                    </span>
                    <span className="text-xs text-slate-500">
                      {a.categoria} · {a.marca} {a.modelo}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Usuario */}
      <div>
        <label htmlFor="userId" className={labelCls}>
          2. Asignar a usuario *
        </label>
        <select id="userId" name="userId" required defaultValue="" className={inputCls}>
          <option value="" disabled>
            Seleccione un colaborador...
          </option>
          {usuarios.map((u) => (
            <option key={u.id} value={u.id}>
              {u.nombre} {u.area ? `(${u.area})` : ""}
            </option>
          ))}
        </select>
      </div>

      {/* Campaña */}
      <div>
        <label htmlFor="campaignId" className={labelCls}>
          3. Campaña
        </label>
        <select id="campaignId" name="campaignId" defaultValue="" className={inputCls}>
          <option value="">Sin campaña</option>
          {campanas.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre} {c.cliente ? `— ${c.cliente}` : ""}
            </option>
          ))}
        </select>
      </div>

      {/* Hostname de entrega */}
      <div>
        <label htmlFor="hostnameEntrega" className={labelCls}>
          4. Hostname al momento de la entrega *
        </label>
        <input
          id="hostnameEntrega"
          name="hostnameEntrega"
          required
          maxLength={60}
          defaultValue={activoSel?.hostname ?? ""}
          key={activoSel?.id ?? "none"}
          placeholder="Se toma del activo, puede corregirlo"
          className={inputCls}
        />
        <p className="mt-1 text-xs text-slate-400">
          Se guarda como copia histórica. Si el equipo cambia de hostname después,
          esta asignación conserva el valor de la entrega.
        </p>
      </div>

      {/* Observaciones */}
      <div>
        <label htmlFor="observaciones" className={labelCls}>
          Observaciones
        </label>
        <textarea
          id="observaciones"
          name="observaciones"
          rows={3}
          maxLength={500}
          placeholder="Condiciones de entrega, accesorios incluidos, etc."
          className={inputCls}
        />
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending || !activoSel}
          className="rounded-md bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors"
        >
          {pending ? "Registrando..." : "Registrar asignación"}
        </button>
        <a
          href="/asignaciones"
          className="rounded-md border border-slate-300 px-5 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          Cancelar
        </a>
      </div>
    </form>
  );
}
