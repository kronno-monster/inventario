# 📦 Registro de avance — Sistema de Inventario de Activos

- **Fecha de actualización:** 10 de noviembre de 2026
- **Ubicación del proyecto:** `C:\Users\jhoan.cruz\projects\inventario-activos`
- **Plan original:** `C:\Users\jhoan.cruz\Desktop\Proyecto de inventario\PLAN-INVENTARIO-ACTIVOS.txt`
- **Respaldo del código:** `C:\Users\jhoan.cruz\Desktop\Proyecto de inventario\inventario-activos-codigo.zip`

---

## Estado actual: ✅ COMPLETADO Y FUNCIONANDO

El sistema está **implementado al 100 % del plan**, compilado en modo producción y verificado
end-to-end con los 3 roles. El servidor corre en **http://localhost:3000** (`npm start`).

Lo que funciona:
- Login con credenciales (Auth.js v5 + bcryptjs, sesión JWT con rol).
- Control de acceso por rol en middleware, páginas y **cada Server Action**.
- CRUD de activos con búsqueda y filtros; alta/edición/baja con reglas de negocio.
- Asignaciones y devoluciones con trazabilidad (hostname histórico, quién entregó, campaña).
- Catálogos: usuarios, campañas, proveedores.
- Dashboard con resumen del inventario.
- Base de datos SQLite poblada con datos demo (seed).

---

## 1. Qué es el proyecto

Sistema web para administrar el inventario de activos tecnológicos (equipos, diademas,
periféricos y equipos de proveedor), su **asignación a colaboradores** — opcionalmente por
campaña — y su **devolución**, con historial completo y control de acceso por roles.

## 2. Stack técnico

| Capa | Tecnología |
|---|---|
| Framework | Next.js 15 (App Router + Server Actions) |
| Lenguaje | TypeScript (strict) |
| UI | Tailwind CSS 4, React 19, todo en español |
| Base de datos | SQLite + Prisma ORM (`prisma/dev.db`) |
| Autenticación | Auth.js v5 (`next-auth@5.0.0-beta.25`) con Credentials + bcryptjs |
| Validación | Zod en servidor (cada formulario/acción) |

## 3. Decisiones técnicas importantes

1. **Enums como String:** SQLite no soporta enums nativos de Prisma, así que los roles y
   estados se modelan como `String` y se validan con Zod en `lib/validators.ts`.
2. **Una sola asignación vigente por activo:** SQLite no soporta índice único parcial, así que
   la regla se valida en servidor dentro de una transacción (`prisma.$transaction`) al crear
   la asignación.
3. **bcryptjs (no bcrypt):** evita problemas de compilación nativa en Windows.
4. **Auth "edge-safe":** la configuración compartida (`lib/auth.config.ts`) no importa
   Prisma/bcrypt para poder usarse en el middleware (Edge Runtime).

## 4. Roles y seguridad (RBAC)

| Rol | Ver catálogos e inventario | Crear/editar activos y asignaciones | Administrar usuarios |
|---|---|---|---|
| **ADMIN** | ✅ | ✅ | ✅ (crear/editar, cambiar contraseñas) |
| **TECH** | ✅ | ✅ | ❌ (solo lectura) |
| **VIEWER** | ✅ | ❌ (redirigido al dashboard) | ❌ |

La seguridad se aplica en **3 capas**:
1. `middleware.ts` — redirige según autenticación y rol (usa la MISMA config de auth).
2. `lib/rbac.ts` (`requireAuth` / `requireRole`) — validación en cada página y en **cada
   Server Action antes de tocar la base de datos** (la UI ocultando botones es solo
   conveniencia; la seguridad real vive en el servidor).
3. Reglas de negocio en las acciones: no asignar activos no DISPONIBLES, no duplicar
   asignaciones vigentes, no dar de baja activos con asignación vigente, no asignar a
   campañas CERRADAS, protección del admin contra auto-degradarse, etc.

## 5. Módulos implementados

- **Login** (`/login`): formulario con mensajes de error en español.
- **Dashboard** (`/`): totales por estado, por categoría, asignaciones vigentes recientes.
- **Activos** (`/activos`): lista con búsqueda (hostname/serial/marca/modelo) y filtros
  (categoría/estado/proveedor); detalle con historial; alta (`/activos/nuevo`) y edición
  (inline en el detalle); baja/eliminación (ADMIN; conserva trazabilidad si hay historial).
- **Asignaciones** (`/asignaciones`): vigentes e historial; nueva asignación
  (`/asignaciones/nueva`) con buscador de activos disponibles; devolución con observaciones
  (el activo vuelve a DISPONIBLE o pasa a REPARACIÓN).
- **Usuarios** (`/usuarios`): catálogo con activos asignados por persona; detalle con
  historial; crear/editar (ADMIN) con roles y reset de contraseña.
- **Campañas** (`/campanas`) y **Proveedores** (`/proveedores`): tarjetas con edición inline
  (ADMIN) y creación.

## 6. Credenciales de prueba (creadas por el seed)

| Rol | Correo | Contraseña |
|---|---|---|
| ADMIN | admin@empresa.com | admin123 |
| TECH | tech@empresa.com | tech123 |
| VIEWER | viewer@empresa.com | viewer123 |

Datos demo adicionales: campaña "Campaña Soporte N1", proveedor "Dell Technologies",
3 activos (LAP-001, HS-002, LAP-PROV-003) y 1 asignación vigente a María Gómez.

## 7. Comandos

> ⚠️ En este equipo usar `npm.cmd` / `npx.cmd` (PowerShell bloquea `npm.ps1` por política
> de ejecución).

```powershell
# Instalar dependencias (primera vez)
npm.cmd install
npx.cmd prisma db push      # crear/actualizar la base de datos
npx.cmd prisma db seed      # datos demo

# Producción
npm.cmd run build            # build de producción
npm.cmd start                # servidor en http://localhost:3000

# Desarrollo
npm.cmd run dev
```

## 8. Bitácora de lo realizado (10-nov-2026)

1. **Implementación completa** del proyecto según el plan: ~35 archivos (esquema Prisma,
   auth, RBAC, middleware, 12 rutas, formularios reutilizables, componentes UI, seed).
2. **Instalación y preparación:** `npm install`, `prisma db push`, `prisma db seed`.
3. **Primer build de producción exitoso.**
4. **Incidente EDR:** el antivirus corporativo borró archivos del proyecto en varias
   oleadas (primero fuentes, luego builds). Se reescribieron los archivos faltantes y se
   creó el respaldo ZIP en el Escritorio.
5. **Bug corregido — ADMIN no podía ver `/activos` y `/asignaciones`:**
   - *Causa:* el middleware creaba su propia instancia de NextAuth sin los callbacks
     `jwt`/`session`, por lo que `session.user.role` llegaba `undefined` → fallback a
     `"VIEWER"` → el ADMIN era redirigido al dashboard desde las rutas de escritura.
   - *Fix:* configuración compartida edge-safe en `lib/auth.config.ts` (callbacks que
     exponen el `role`); `lib/auth.ts` la extiende con el provider Credentials;
     `middleware.ts` usa `NextAuth(authConfig).auth`.
6. **Bug corregido — páginas devolvían 404 tras rebuild:**
   - *Causa:* el EDR había borrado las páginas compiladas de `.next\server\app`; los
     rebuilds posteriores reportaban éxito pero **reutilizaban la caché incremental obsoleta
     y no reescribían esos archivos** (solo sobrevivía la API route de auth).
   - *Fix:* borrar `.next` por completo antes de reconstruir. El build fresco escribió los
     61 archivos correctamente.
7. **Verificación end-to-end en producción** (ver resultados abajo). Todo estable.

## 9. Verificación E2E (producción, 10-nov-2026)

| Rol | `/` | `/activos` | `/asignaciones` | `/usuarios` | `/campanas` | `/proveedores` |
|---|---|---|---|---|---|---|
| Anónimo | 307→login | 307→login | 307→login | 307→login | 307→login | 307→login |
| ADMIN | 200 | **200** | **200** | 200 | 200 | 200 |
| TECH | — | 200 | 200 | — | — | — |
| VIEWER | — | 307→dashboard | 307→dashboard | — | — | — |

(307 = redirección del middleware; el rol VIEWER queda correctamente bloqueado de las
rutas de escritura.)

## 10. ⚠️ Riesgo pendiente: EDR corporativo

El antivirus/EDR de la empresa **borró archivos de este proyecto durante el desarrollo**
(fuentes, `node_modules` y builds) con retardo de minutos. Mientras IT no excluya la carpeta,
el proyecto es inestable: si las páginas vuelven a dar **404**, es que el EDR borró el build.

**Receta de recuperación (ejecutar en la carpeta del proyecto):**

```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
Remove-Item .next -Recurse -Force
npm.cmd run build
npm.cmd start
```

Si el EDR borra **fuentes**, restaurar desde el ZIP del Escritorio y repetir:
`npm.cmd install`, `npx.cmd prisma db push`, `npx.cmd prisma db seed`, `npm.cmd run build`.

**Acción recomendada (pendiente):** pedir a IT la exclusión de
`C:\Users\jhoan.cruz\projects\inventario-activos` del escaneo en tiempo real.

## 11. Siguientes pasos sugeridos

1. **Prioritario:** whitelist del EDR para la carpeta del proyecto (ver sección 10).
2. Cambiar `AUTH_SECRET` (`.env`) por un valor real y único antes de compartir el acceso.
3. Copias periódicas de `prisma/dev.db` (ahí vive la información real del inventario).
4. Mejoras futuras opcionales: exportar reportes a Excel/CSV, paginación en listados,
   registro de auditoría de cambios, cambiar contraseñas por política.

---

*Documento generado por la sesión de desarrollo del 10-nov-2026. Copia de este archivo en:
`C:\Users\jhoan.cruz\Desktop\Proyecto de inventario\REGISTRO-AVANCE.md`.*
