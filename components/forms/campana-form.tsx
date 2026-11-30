"use client";

import { useActionState } from "react";
import {
  crearCampana,
  actualizarCampana,
  type CampanaState,
} from "@/app/(app)/campanas/actions";

const initialState: CampanaState = {};

const inputCls =
  "w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500";
const labelCls = "block text-sm font-medium text-slate-700 mb-1";

export type CampanaDefaults = {
  nombre?: string;
  cliente?: string;
  estado?: string;
  fechaInicio?: string;
  fechaFin?: string;
};

export function CampanaForm({
  campanaId,
  defaults,
  esEdicion = false,
}: {
  campanaId?: string;
  defaults?: CampanaDefaults;
  esEdicion?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    esEdicion ? actualizarCampana : crearCampana,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      {campanaId && <input type="hidden" name="id" value={campanaId} />}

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
          <label htmlFor="nombre" className={labelCls}>Nombre de la campaña *</label>
          <input id="nombre" name="nombre" required maxLength={100}
            defaultValue={defaults?.nombre} className={inputCls} placeholder="Campaña Soporte N1" />
        </div>
        <div>
          <label htmlFor="cliente" className={labelCls}>Cliente</label>
          <input id="cliente" name="cliente" maxLength={100}
            defaultValue={defaults?.cliente} className={inputCls} placeholder="Nombre del cliente" />
        </div>
        <div>
          <label htmlFor="estado" className={labelCls}>Estado</label>
          <select id="estado" name="estado" defaultValue={defaults?.estado ?? "ACTIVA"} className={inputCls}>
            <option value="ACTIVA">ACTIVA</option>
            <option value="CERRADA">CERRADA</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="fechaInicio" className={labelCls}>Fecha inicio</label>
            <input id="fechaInicio" name="fechaInicio" type="date"
              defaultValue={defaults?.fechaInicio} className={inputCls} />
          </div>
          <div>
            <label htmlFor="fechaFin" className={labelCls}>Fecha fin</label>
            <input id="fechaFin" name="fechaFin" type="date"
              defaultValue={defaults?.fechaFin} className={inputCls} />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors"
      >
        {pending ? "Guardando..." : esEdicion ? "Guardar cambios" : "Crear campaña"}
      </button>
    </form>
  );
}
