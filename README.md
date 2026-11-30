# Inventario de Activos

Sistema web para administrar el inventario de activos tecnológicos (equipos, diademas,
periféricos y equipos de proveedor), asignarlos a colaboradores por campaña y registrar
sus devoluciones con trazabilidad.

## Stack

- Next.js 15 (App Router + Server Actions)
- TypeScript
- Tailwind CSS 4
- Prisma ORM + SQLite
- Auth.js v5 con credenciales y bcryptjs
- Zod para validación en servidor

## Requisitos

- Node.js 20 o superior
- npm

## Instalación

```powershell
npm install
Copy-Item .env.example .env
npx prisma db push
npx prisma db seed
npm run dev
```

La aplicación queda disponible en `http://localhost:3000`.

> En Windows con políticas de PowerShell que bloquean `npm.ps1`, usar `npm.cmd` y `npx.cmd`.

## Variables de entorno

Copiar `.env.example` a `.env` y completar:

| Variable | Descripción |
|---|---|
| `DATABASE_URL` | Ruta del archivo SQLite (`file:./dev.db`) |
| `AUTH_SECRET` | Secreto único de Auth.js; generar con `npx auth secret` |
| `AUTH_URL` | URL pública del servidor (IP o dominio en producción) |

**Nunca versionar `.env` ni `prisma/dev.db`.**

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción (incluye `prisma generate`) |
| `npm start` | Servidor de producción |
| `npm run db:push` | Sincronizar el esquema con la base de datos |
| `npm run db:seed` | Cargar datos demo |
| `npm run lint` | Linter (pendiente de configurar) |

## Roles

| Rol | Permisos |
|---|---|
| `ADMIN` | Acceso total: inventario, asignaciones, catálogos y usuarios |
| `TECH` | Inventario y asignaciones; catálogos en solo lectura |
| `VIEWER` | Solo consulta |

El seed crea usuarios demo:

| Rol | Correo | Contraseña |
|---|---|---|
| ADMIN | `admin@empresa.com` | `admin123` |
| TECH | `tech@empresa.com` | `tech123` |
| VIEWER | `viewer@empresa.com` | `viewer123` |

Cambiar estas credenciales antes de usar el sistema con datos reales.

## Estructura

```
app/            Rutas y Server Actions
components/     Componentes de UI y formularios
lib/            Auth, RBAC, Prisma y validadores
prisma/         Esquema, seed y base de datos local
types/          Tipos de NextAuth
```

## Operación

- La base de datos vive en `prisma/dev.db`; hacer copias periódicas.
- El detalle de la implementación y la bitácora están en `REGISTRO-AVANCE.md`.
- Para producción: `npm run build` y `npm start` detrás de PM2 o un servicio de Windows.
