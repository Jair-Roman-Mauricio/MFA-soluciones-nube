require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // 1. Roles
  const rolesData = [
    { nombre: 'Admin', descripcion: 'Administrador del sistema completo' },
    { nombre: 'Gerente', descripcion: 'Gerente de una tienda específica' },
    { nombre: 'Empleado', descripcion: 'Empleado de tienda' },
    { nombre: 'Auditor', descripcion: 'Auditor con acceso solo lectura' },
  ];

  for (const r of rolesData) {
    await prisma.rol.upsert({
      where: { nombre: r.nombre },
      update: {},
      create: r,
    });
  }
  console.log('Roles seeded.');

  const adminRole = await prisma.rol.findUnique({ where: { nombre: 'Admin' } });
  const gerenteRole = await prisma.rol.findUnique({ where: { nombre: 'Gerente' } });
  const empleadoRole = await prisma.rol.findUnique({ where: { nombre: 'Empleado' } });

  // 2. Tiendas
  const tiendaLima = await prisma.tienda.create({
    data: {
      nombre: 'TechStore Lima',
      ubicacion: 'Lima, Perú',
    },
  });

  const tiendaArequipa = await prisma.tienda.create({
    data: {
      nombre: 'TechStore Arequipa',
      ubicacion: 'Arequipa, Perú',
    },
  });
  console.log('Tiendas seeded.');

  // 3. Usuarios
  const passwordHash = await bcrypt.hash('TechStore123!', 12);

  const adminUser = await prisma.usuario.create({
    data: {
      email: 'admin@techstore.com',
      password_hash: passwordHash,
      nombre_completo: 'Administrador Principal',
    },
  });

  await prisma.usuarioRol.create({
    data: {
      usuario_id: adminUser.id,
      rol_id: adminRole.id,
    },
  });

  const gerenteUser = await prisma.usuario.create({
    data: {
      email: 'gerente_lima@techstore.com',
      password_hash: passwordHash,
      nombre_completo: 'Gerente Lima',
      tienda_id: tiendaLima.id,
    },
  });

  await prisma.usuarioRol.create({
    data: {
      usuario_id: gerenteUser.id,
      rol_id: gerenteRole.id,
    },
  });

  const empleadoUser = await prisma.usuario.create({
    data: {
      email: 'empleado_lima@techstore.com',
      password_hash: passwordHash,
      nombre_completo: 'Empleado Lima',
      tienda_id: tiendaLima.id,
    },
  });

  await prisma.usuarioRol.create({
    data: {
      usuario_id: empleadoUser.id,
      rol_id: empleadoRole.id,
    },
  });
  console.log('Usuarios seeded.');

  // 4. Productos
  await prisma.producto.create({
    data: {
      nombre: 'Laptop HP Envy',
      descripcion: 'Laptop premium 16GB RAM',
      precio: 2999.99,
      stock: 10,
      categoria: 'Laptops',
      tienda_id: tiendaLima.id,
      es_premium: true,
      creado_por_id: adminUser.id,
    },
  });

  await prisma.producto.create({
    data: {
      nombre: 'Mouse Logitech G203',
      descripcion: 'Mouse gamer RGB',
      precio: 120.00,
      stock: 50,
      categoria: 'Periféricos',
      tienda_id: tiendaLima.id,
      es_premium: false,
      creado_por_id: gerenteUser.id,
    },
  });

  console.log('Productos seeded.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
