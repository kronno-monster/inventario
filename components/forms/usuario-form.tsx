"use client";

import { useActionState } from "react";
import {
  crearUsuario,
  actualizarUsuario,
  type UsuarioState,
} from "@/app/(app)/usuarios/actions";

const initialState: UsuarioState = {};

const inputCls =
  "w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500";
const labelCls = "block text-sm font-medium text-slate-700 mb-1";

export type UsuarioDefaults = {
  nombre?: string;
  email?: string;
  area?: string;
  activo?: boolean;
  role?: string;
};

export function UsuarioForm({
  usuarioId,
  defaults,
  esEdicion = false,
}: {
  usuarioId?: string;
  defaults?: UsuarioDefaults;
  esEdicion?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    esEdicion ? actualizarUsuario : crearUsuario,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      {usuarioId && <input type="hidden" name="id" value={usuarioId} />}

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
          <label htmlFor="nombre" className={labelCls}>Nombre *</label>
          <input id="nombre" name="nombre" required maxLength={100}
            defaultValue={defaults?.nombre} className={inputCls} placeholder="Nombre completo" />
        </div>
        <div>
          <label htmlFor="email" className={labelCls}>Correo *</label>
          <input id="email" name="email" type="email" required maxLength={100}
            defaultValue={defaults?.email} className={inputCls} placeholder="usuario@empresa.com" />
        </div>
        <div>
          <label htmlFor="area" className={labelCls}>Área</label>
          <input id="area" name="area" maxLength={60}
            defaultValue={defaults?.area} className={inputCls} placeholder="TI, Ventas, Operaciones..." />
        </div>
        <div>
          <label htmlFor="role" className={labelCls}>Rol *</label>
          <select id="role" name="role" defaultValue={defaults?.role ?? "VIEWER"} className={inputCls}>
            <option value="VIEWER">VIEWER — Solo consulta</option>
            <option value="TECH">TECH — Activos y asignaciones</option>
            <option value="ADMIN">ADMIN — Acceso total</option>
          </select>
        </div>
        <div className="flex items-center gap-2 pt-6">
          <input
            id="activo"
            name="activo"
            type="checkbox"
            defaultChecked={defaults?.activo ?? true}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <label htmlFor="activo" className="text-sm text-slate-700">
            Colaborador activo
          </label>
        </div>
        <div>
          <label htmlFor="password" className={labelCls}>
            {esEdicion ? "Nueva contraseña (opcional)" : "Contraseña *"}
          </label>
          <input id="password" name="password" type="password" minLength={6} maxLength={72}
            className={inputCls} placeholder="Mínimo 6 caracteres" />
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors"
      >
        {pending ? "Guardando..." : esEdicion ? "Guardar cambios" : "Crear usuario"}
      </button>
    </form>
  );
}
