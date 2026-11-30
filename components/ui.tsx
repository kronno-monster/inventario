import type { ReactNode } from "react";

const COLORS: Record<string, string> = {
  DISPONIBLE: "bg-emerald-100 text-emerald-700 border-emerald-200",
  ASIGNADO: "bg-blue-100 text-blue-700 border-blue-200",
  REPARACION: "bg-amber-100 text-amber-700 border-amber-200",
  BAJA: "bg-slate-200 text-slate-600 border-slate-300",
  ACTIVA: "bg-emerald-100 text-emerald-700 border-emerald-200",
  CERRADA: "bg-slate-200 text-slate-600 border-slate-300",
  EQUIPO: "bg-indigo-100 text-indigo-700 border-indigo-200",
  DIADEMA: "bg-purple-100 text-purple-700 border-purple-200",
  PERIFERICO: "bg-cyan-100 text-cyan-700 border-cyan-200",
  PROVEEDOR: "bg-orange-100 text-orange-700 border-orange-200",
  OTRO: "bg-slate-100 text-slate-600 border-slate-200",
  ADMIN: "bg-rose-100 text-rose-700 border-rose-200",
  TECH: "bg-indigo-100 text-indigo-700 border-indigo-200",
  VIEWER: "bg-slate-100 text-slate-600 border-slate-200",
  vigente: "bg-blue-100 text-blue-700 border-blue-200",
  devuelto: "bg-slate-100 text-slate-600 border-slate-200",
};

export function Badge({ value, variant }: { value: string; variant?: string }) {
  const color = COLORS[variant ?? value] ?? "bg-slate-100 text-slate-600 border-slate-200";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${color}`}
    >
      {value}
    </span>
  );
}

export function Card({
  title,
  children,
  action,
}: {
  title?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
      {(title || action) && (
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          {title && <h2 className="font-semibold text-slate-800">{title}</h2>}
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number | string;
  icon: string;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex items-center gap-4">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl ${color}`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold text-slate-900 leading-tight">{value}</p>
        <p className="text-sm text-slate-500 truncate">{label}</p>
      </div>
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-10 text-slate-400 text-sm">{message}</div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        {description && <p className="text-sm text-slate-500 mt-1">{description}</p>}
      </div>
      {action}
    </div>
  );
}
