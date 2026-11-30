"use client";

import { eliminarActivo } from "@/app/(app)/activos/actions";

export function EliminarActivoButton({ activoId }: { activoId: string }) {
  return (
    <form
      action={eliminarActivo}
      onSubmit={(e) => {
        if (!confirm("¿Seguro que desea eliminar o dar de baja este activo?")) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={activoId} />
      <button
        type="submit"
        className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
      >
        Eliminar activo
      </button>
    </form>
  );
}
