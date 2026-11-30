"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = {
  href: string;
  label: string;
  icon: string;
};

const NAV_COMUN: NavItem[] = [
  { href: "/", label: "Dashboard", icon: "📊" },
  { href: "/usuarios", label: "Usuarios", icon: "👥" },
  { href: "/campanas", label: "Campañas", icon: "🎯" },
  { href: "/proveedores", label: "Proveedores", icon: "🏢" },
];

const NAV_ESCRITURA: NavItem[] = [
  { href: "/activos", label: "Activos", icon: "💻" },
  { href: "/asignaciones", label: "Asignaciones", icon: "🔄" },
];

export function Sidebar({
  role,
  userName,
}: {
  role: string;
  userName: string;
}) {
  const pathname = usePathname();
  const puedeEscribir = role === "ADMIN" || role === "TECH";

  const items = [...NAV_COMUN];
  if (puedeEscribir) {
    items.splice(1, 0, ...NAV_ESCRITURA);
  }

  return (
    <aside className="hidden md:flex md:w-60 md:flex-col bg-slate-900 text-slate-100">
      <div className="flex h-16 items-center gap-2 px-5 border-b border-slate-800">
        <span className="text-xl">📦</span>
        <span className="font-bold tracking-tight">Inventario</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {items.map((item) => {
          const activo =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                activo
                  ? "bg-indigo-600 text-white font-medium"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 px-5 py-4">
        <p className="text-sm font-medium text-white truncate">{userName}</p>
        <p className="text-xs text-slate-400">Rol: {role}</p>
      </div>
    </aside>
  );
}

export function MobileNav({ role }: { role: string }) {
  const pathname = usePathname();
  const puedeEscribir = role === "ADMIN" || role === "TECH";

  const items: NavItem[] = [{ href: "/", label: "Inicio", icon: "📊" }];
  if (puedeEscribir) {
    items.push(
      { href: "/activos", label: "Activos", icon: "💻" },
      { href: "/asignaciones", label: "Asig.", icon: "🔄" }
    );
  }
  items.push({ href: "/usuarios", label: "Usuarios", icon: "👥" });

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-10 bg-slate-900 text-slate-100 flex justify-around">
      {items.map((item) => {
        const activo =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center py-2 px-3 text-xs ${
              activo ? "text-indigo-400" : "text-slate-300"
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
