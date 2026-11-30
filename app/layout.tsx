import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Inventario de Activos",
  description: "Sistema de inventario de activos y asignaciones por campaña",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className="antialiased">{children}</body>
    </html>
  );
}
