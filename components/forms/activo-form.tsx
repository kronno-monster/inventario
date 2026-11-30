"use client";

import { useActionState } from "react";
import {
  crearActivo,
  actualizarActivo,
  type ActionState,
} from "@/app/(app)/activos/actions";

type Vendor = { id: string; nombre: string };

export type ActivoDefaults = {
  hostname?: string;
  serial?: string;
  categoria?: string;
  marca?: string;
  modelo?: string;
  estado?: string;
  vendorId?: string;
  fechaCompra?: string;
  garantiaHasta?: string;
  notas?: string;
};

const initialState: ActionState = {};

const inputCls =
  "w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500";
const labelCls = "block text-sm font-medium text-slate-700 mb-1";

export function ActivoForm({
  vendors,
  activoId,
  defaults,
  esEdicion = false,
}: {
  vendors: Vendor[];
  activoId?: string;
  defaults?: ActivoDefaults;
  esEdicion?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    esEdicion ? actualizarActivo : crearActivo,
    initialState
  );

  return (
    <form action={formAction} className="space-y-5">
      {activoId && <input type="hidden" name="id" value={activoId} />}

      {state.error && (
        <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}
      {state.success && (
        <div className="rounded-md bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
          {state.success}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="hostname" className={labelCls}>
            Hostname *
          </label>
          <input
            id="hostname"
            name="hostname"
            required
            maxLength={60}
            defaultValue={defaults?.hostname}
            placeholder="LAP-001"
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="serial" className={labelCls}>
            Serial *
          </label>
          <input
            id="serial"
            name="serial"
            required
            maxLength={60}
            defaultValue={defaults?.serial}
            placeholder="SN-XXXX-001"
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="categoria" className={labelCls}>
            Categoría *
          </label>
          <select
            id="categoria"
            name="categoria"
            defaultValue={defaults?.categoria ?? "EQUIPO"}
            className={inputCls}
          >
            {["EQUIPO", "DIADEMA", "PERIFERICO", "PROVEEDOR", "OTRO"].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="estado" className={labelCls}>
            Estado *
          </label>
          <select
            id="estado"
            name="estado"
            defaultValue={defaults?.estado ?? "DISPONIBLE"}
            className={inputCls}
          >
            {["DISPONIBLE", "REPARACION", "BAJA"].map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
          {esEdicion && (
            <p className="mt-1 text-xs text-slate-400">
              Un activo asignado cambia de estado solo al devolverse.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="marca" className={labelCls}>
            Marca
          </label>
          <input
            id="marca"
            name="marca"
            maxLength={60}
            defaultValue={defaults?.marca}
            placeholder="Dell, HP, Logitech..."
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="modelo" className={labelCls}>
            Modelo
          </label>
          <input
            id="modelo"
            name="modelo"
            maxLength={80}
            defaultValue={defaults?.modelo}
            placeholder="Latitude 5540"
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="vendorId" className={labelCls}>
            Proveedor
          </label>
          <select
            id="vendorId"
            name="vendorId"
            defaultValue={defaults?.vendorId ?? ""}
            className={inputCls}
          >
            <option value="">Sin proveedor</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="fechaCompra" className={labelCls}>
              Fecha de compra
            </label>
            <input
              id="fechaCompra"
              name="fechaCompra"
              type="date"
              defaultValue={defaults?.fechaCompra}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="garantiaHasta" className={labelCls}>
              Garantía hasta
            </label>
            <input
              id="garantiaHasta"
              name="garantiaHasta"
              type="date"
              defaultValue={defaults?.garantiaHasta}
              className={inputCls}
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="notas" className={labelCls}>
            Notas
          </label>
          <textarea
            id="notas"
            name="notas"
            rows={3}
            maxLength={500}
            defaultValue={defaults?.notas}
            placeholder="Observaciones del activo..."
            className={inputCls}
          />
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors"
        >
          {pending ? "Guardando..." : esEdicion ? "Guardar cambios" : "Crear activo"}
        </button>
        <a
          href="/activos"
          className="rounded-md border border-slate-300 px-5 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          Cancelar
        </a>
      </div>
    </form>
  );
}
