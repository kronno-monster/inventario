"use client";

import { useActionState } from "react";
import {
  crearProveedor,
  actualizarProveedor,
  type ProveedorState,
} from "@/app/(app)/proveedores/actions";

const initialState: ProveedorState = {};

const inputCls =
  "w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500";
const labelCls = "block text-sm font-medium text-slate-700 mb-1";

export type ProveedorDefaults = {
  nombre?: string;
  contacto?: string;
  telefono?: string;
  notas?: string;
};

export function ProveedorForm({
  proveedorId,
  defaults,
  esEdicion = false,
}: {
  proveedorId?: string;
  defaults?: ProveedorDefaults;
  esEdicion?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    esEdicion ? actualizarProveedor : crearProveedor,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      {proveedorId && <input type="hidden" name="id" value={proveedorId} />}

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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="nombre" className={labelCls}>Nombre del proveedor *</label>
          <input id="nombre" name="nombre" required maxLength={100}
            defaultValue={defaults?.nombre} className={inputCls} placeholder="Dell Technologies" />
        </div>
        <div>
          <label htmlFor="contacto" className={labelCls}>Contacto</label>
          <input id="contacto" name="contacto" maxLength={100}
            defaultValue={defaults?.contacto} className={inputCls} placeholder="Nombre del contacto" />
        </div>
        <div>
          <label htmlFor="telefono" className={labelCls}>Teléfono</label>
          <input id="telefono" name="telefono" maxLength={40}
            defaultValue={defaults?.telefono} className={inputCls} placeholder="555-1234" />
        </div>
        <div className="md:col-span-3">
          <label htmlFor="notas" className={labelCls}>Notas</label>
          <textarea id="notas" name="notas" rows={2} maxLength={500}
            defaultValue={defaults?.notas} className={inputCls}
            placeholder="Observaciones del proveedor..." />
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors"
      >
        {pending ? "Guardando..." : esEdicion ? "Guardar cambios" : "Crear proveedor"}
      </button>
    </form>
  );
}
