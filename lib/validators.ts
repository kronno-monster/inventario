import { z } from "zod";

export const ROLES = ["ADMIN", "TECH", "VIEWER"] as const;
export const ESTADOS_ACTIVO = [
  "DISPONIBLE",
  "ASIGNADO",
  "REPARACION",
  "BAJA",
] as const;
export const CATEGORIAS = [
  "EQUIPO",
  "DIADEMA",
  "PERIFERICO",
  "PROVEEDOR",
  "OTRO",
] as const;
export const ESTADOS_CAMPANA = ["ACTIVA", "CERRADA"] as const;

const texto = (min: number, max: number) =>
  z.string().trim().min(min, `Mínimo ${min} caracteres`).max(max, `Máximo ${max} caracteres`);

const fechaOpcional = z
  .string()
  .optional()
  .nullable()
  .transform((v) => (v && v !== "" ? new Date(v) : null));

// ---------- LOGIN ----------
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Correo inválido"),
  password: z.string().min(1, "Ingrese la contraseña"),
});

// ---------- USUARIOS ----------
export const usuarioSchema = z.object({
  nombre: texto(2, 100),
  email: z.string().trim().toLowerCase().email("Correo inválido"),
  area: z.string().trim().max(60).optional().default(""),
  activo: z.boolean().default(true),
  role: z.enum(ROLES).default("VIEWER"),
  password: z.string().min(6, "Mínimo 6 caracteres").max(72).optional().or(z.literal("")),
});

// ---------- CAMPAÑAS ----------
export const campanaSchema = z.object({
  nombre: texto(2, 100),
  cliente: z.string().trim().max(100).optional().default(""),
  estado: z.enum(ESTADOS_CAMPANA).default("ACTIVA"),
  fechaInicio: fechaOpcional,
  fechaFin: fechaOpcional,
});

// ---------- PROVEEDORES ----------
export const proveedorSchema = z.object({
  nombre: texto(2, 100),
  contacto: z.string().trim().max(100).optional().default(""),
  telefono: z.string().trim().max(40).optional().default(""),
  notas: z.string().trim().max(500).optional().default(""),
});

// ---------- ACTIVOS ----------
export const activoSchema = z.object({
  hostname: texto(1, 60),
  serial: texto(1, 60),
  categoria: z.enum(CATEGORIAS).default("OTRO"),
  marca: z.string().trim().max(60).optional().default(""),
  modelo: z.string().trim().max(80).optional().default(""),
  estado: z.enum(ESTADOS_ACTIVO).default("DISPONIBLE"),
  vendorId: z.string().trim().optional().nullable().transform((v) => (v === "" ? null : v ?? null)),
  fechaCompra: fechaOpcional,
  garantiaHasta: fechaOpcional,
  notas: z.string().trim().max(500).optional().default(""),
});

// ---------- ASIGNACIONES ----------
export const asignacionSchema = z.object({
  assetId: z.string().min(1, "Seleccione un activo"),
  userId: z.string().min(1, "Seleccione un usuario"),
  campaignId: z.string().optional().nullable().transform((v) => (v === "" ? null : v ?? null)),
  hostnameEntrega: z.string().trim().min(1, "El hostname de entrega es obligatorio").max(60),
  observaciones: z.string().trim().max(500).optional().default(""),
});

export const devolucionSchema = z.object({
  assignmentId: z.string().min(1, "Asignación inválida"),
  observaciones: z.string().trim().max(500).optional().default(""),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type UsuarioInput = z.infer<typeof usuarioSchema>;
export type CampanaInput = z.infer<typeof campanaSchema>;
export type ProveedorInput = z.infer<typeof proveedorSchema>;
export type ActivoInput = z.infer<typeof activoSchema>;
export type AsignacionInput = z.infer<typeof asignacionSchema>;
