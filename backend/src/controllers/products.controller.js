const prisma = require('../config/database');
const { NotFoundError } = require('../utils/errors');
const { createProductSchema, updateProductSchema } = require('../validators/products.validator');

// Helper to log audit actions
const logAudit = async (userId, accion, recurso, recursoId, detalles, ipAddress) => {
  try {
    await prisma.auditLog.create({
      data: {
        usuario_id: userId,
        accion,
        recurso,
        recurso_id: recursoId,
        detalles,
        ip_address: ipAddress,
      }
    });
  } catch (err) {
    console.error('Error logging audit:', err);
  }
};

exports.getProducts = async (req, res, next) => {
  try {
    const { roles, tienda_id } = req.user;

    let where = {};
    // Admin and Auditor see all; others see only their tienda
    if (!roles.includes('Admin') && !roles.includes('Auditor')) {
      where.tienda_id = tienda_id;
    }

    const products = await prisma.producto.findMany({
      where,
      include: {
        tienda: true,
        creado_por: { select: { id: true, nombre_completo: true, email: true } }
      },
      orderBy: { fecha_creacion: 'desc' }
    });

    res.json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
};

exports.getProduct = async (req, res, next) => {
  try {
    // req.product is loaded by the loadProduct middleware
    const product = req.product;
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const data = createProductSchema.parse(req.body);

    // For non-admin, force tienda_id to their own
    if (!req.user.roles.includes('Admin')) {
      data.tienda_id = req.user.tienda_id;
    }

    const product = await prisma.producto.create({
      data: {
        ...data,
        creado_por_id: req.user.userId,
      },
      include: { tienda: true }
    });

    await logAudit(req.user.userId, 'CREATE', 'producto', product.id, data, req.ip);

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const updateData = updateProductSchema.parse(req.body);

    // Filter to allowed fields if ABAC restricted them
    let filteredData = updateData;
    if (req.allowedFields) {
      filteredData = {};
      for (const field of req.allowedFields) {
        if (updateData[field] !== undefined) {
          filteredData[field] = updateData[field];
        }
      }
    }

    const previousData = req.product;

    const updated = await prisma.producto.update({
      where: { id: parseInt(req.params.id) },
      data: filteredData,
      include: { tienda: true }
    });

    await logAudit(req.user.userId, 'UPDATE', 'producto', updated.id, {
      previous: {
        nombre: previousData.nombre,
        precio: previousData.precio,
        stock: previousData.stock,
        categoria: previousData.categoria,
      },
      updated: filteredData
    }, req.ip);

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = req.product;

    await prisma.producto.delete({ where: { id: product.id } });

    await logAudit(req.user.userId, 'DELETE', 'producto', product.id, {
      nombre: product.nombre,
      es_premium: product.es_premium
    }, req.ip);

    res.json({ success: true, message: 'Producto eliminado correctamente' });
  } catch (error) {
    next(error);
  }
};

// Audit log endpoint
exports.getAuditLogs = async (req, res, next) => {
  try {
    const logs = await prisma.auditLog.findMany({
      include: {
        usuario: { select: { id: true, nombre_completo: true, email: true } }
      },
      orderBy: { fecha: 'desc' },
      take: 100
    });

    res.json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
};
