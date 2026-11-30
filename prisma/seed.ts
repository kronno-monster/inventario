import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashAdmin = bcrypt.hashSync("admin123", 10);
  const hashTech = bcrypt.hashSync("tech123", 10);
  const hashView = bcrypt.hashSync("viewer123", 10);

  // Usuarios del sistema (colaboradores con cuenta)
  const admin = await prisma.user.create({
    data: {
      nombre: "Administrador del Sistema",
      email: "admin@empresa.com",
      area: "TI",
      role: "ADMIN",
      passwordHash: hashAdmin,
    },
  });

  await prisma.user.create({
    data: {
      nombre: "Técnico de Soporte",
      email: "tech@empresa.com",
      area: "TI",
      role: "TECH",
      passwordHash: hashTech,
    },
  });

  await prisma.user.create({
    data: {
      nombre: "Consultor de Vista",
      email: "viewer@empresa.com",
      area: "Operaciones",
      role: "VIEWER",
      passwordHash: hashView,
    },
  });

  // Colaboradores sin cuenta (solo para asignarles activos)
  const maria = await prisma.user.create({
    data: {
      nombre: "María Gómez",
      email: "maria.gomez@empresa.com",
      area: "Ventas",
      role: "VIEWER",
      passwordHash: hashView,
    },
  });

  // Campaña demo
  const campana = await prisma.campaign.create({
    data: {
      nombre: "Campaña Soporte N1",
      cliente: "Cliente Telecom",
      estado: "ACTIVA",
      fechaInicio: new Date("2026-01-15"),
    },
  });

  // Proveedor demo
  const proveedor = await prisma.vendor.create({
    data: {
      nombre: "Dell Technologies",
      contacto: "Juan Pérez",
      telefono: "555-1234",
      notas: "Proveedor de laptops y equipos de cómputo",
    },
  });

  // Activos demo
  const laptop = await prisma.asset.create({
    data: {
      hostname: "LAP-001",
      serial: "SN-DELL-001",
      categoria: "EQUIPO",
      marca: "Dell",
      modelo: "Latitude 5540",
      estado: "DISPONIBLE",
      vendorId: proveedor.id,
      fechaCompra: new Date("2025-06-10"),
      garantiaHasta: new Date("2028-06-10"),
    },
  });

  await prisma.asset.create({
    data: {
      hostname: "HS-002",
      serial: "SN-LOG-002",
      categoria: "DIADEMA",
      marca: "Logitech",
      modelo: "H340",
      estado: "DISPONIBLE",
    },
  });

  await prisma.asset.create({
    data: {
      hostname: "LAP-PROV-003",
      serial: "SN-HP-003",
      categoria: "PROVEEDOR",
      marca: "HP",
      modelo: "ProBook 450",
      estado: "DISPONIBLE",
      notas: "Equipo prestado por proveedor",
    },
  });

  // Una asignación vigente de ejemplo
  const headset = await prisma.asset.findUniqueOrThrow({
    where: { serial: "SN-LOG-002" },
  });

  await prisma.asset.update({
    where: { id: headset.id },
    data: { estado: "ASIGNADO" },
  });

  await prisma.assignment.create({
    data: {
      assetId: headset.id,
      userId: maria.id,
      campaignId: campana.id,
      hostnameEntrega: headset.hostname,
      entregadoPorId: admin.id,
      observaciones: "Entrega inicial de diadema para campaña Soporte N1",
    },
  });

  console.log("Seed completado.");
  console.log("Usuarios creados:");
  console.log("  ADMIN  -> admin@empresa.com / admin123");
  console.log("  TECH   -> tech@empresa.com / tech123");
  console.log("  VIEWER -> viewer@empresa.com / viewer123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
