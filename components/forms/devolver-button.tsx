"use client";

import { useActionState } from "react";
import {
  registrarDevolucion,
  type AsignacionState,
} from "@/app/(app)/asignaciones/actions";

const initialState: AsignacionState = {};

export function DevolverButton({ assignmentId }: { assignmentId: string }) {
  const [state, formAction, pending] = useActionState(
    registrarDevolucion,
    initialState
  );

  return (
    <form
      action={formAction}
      className="flex items-center gap-2 flex-wrap"
      onSubmit={(e) => {
        const obs = prompt(
          "Observaciones de la devolución (opcional):"
        );
        if (obs === null) {
          e.preventDefault();
          return;
        }
        const form = e.currentTarget;
        const input = form.querySelector<HTMLInputElement>('input[name="observaciones"]');
        if (input) input.value = obs;
      }}
    >
      <input type="hidden" name="assignmentId" value={assignmentId} />
      <input type="hidden" name="observaciones" />
      {state.error && (
        <span className="text-xs text-red-600">{state.error}</span>
      )}
      {state.success && (
        <span className="text-xs text-emerald-600">{state.success}</span>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600 disabled:opacity-60 transition-colors"
      >
        {pending ? "Registrando..." : "Devolver"}
      </button>
    </form>
  );
}
