"use client";

import { signOut } from "next-auth/react";
import { MobileNav, Sidebar } from "@/components/sidebar";

export function AppShell({
  role,
  userName,
  children,
}: {
  role: string;
  userName: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex bg-slate-100">
      <Sidebar role={role} userName={userName} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <h1 className="text-lg font-semibold text-slate-800">
            Inventario de Activos
          </h1>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-sm text-slate-500">
              {userName} · <span className="font-medium">{role}</span>
            </span>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Salir
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 pb-20 md:pb-6">{children}</main>
      </div>

      <MobileNav role={role} />
    </div>
  );
}
