const prisma = require('../config/database');
const { NotFoundError } = require('../utils/errors');

exports.getTiendas = async (req, res, next) => {
  try {
    const tiendas = await prisma.tienda.findMany({
      orderBy: { nombre: 'asc' }
    });
    res.json({ success: true, data: tiendas });
  } catch (error) {
    next(error);
  }
};

exports.getTienda = async (req, res, next) => {
  try {
    const { id } = req.params;
    const tienda = await prisma.tienda.findUnique({ where: { id: parseInt(id) } });
    if (!tienda) throw new NotFoundError('Tienda no encontrada');
    res.json({ success: true, data: tienda });
  } catch (error) {
    next(error);
  }
};

exports.createTienda = async (req, res, next) => {
  try {
    const { nombre, ubicacion } = req.body;
    const tienda = await prisma.tienda.create({
      data: { nombre, ubicacion }
    });
    res.status(201).json({ success: true, data: tienda });
  } catch (error) {
    next(error);
  }
};

exports.updateTienda = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nombre, ubicacion, activa } = req.body;
    
    const updated = await prisma.tienda.update({
      where: { id: parseInt(id) },
      data: { nombre, ubicacion, activa }
    });
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

exports.deleteTienda = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Check if tienda has products or users
    const usersCount = await prisma.usuario.count({ where: { tienda_id: parseInt(id) } });
    const productsCount = await prisma.producto.count({ where: { tienda_id: parseInt(id) } });
    
    if (usersCount > 0 || productsCount > 0) {
      throw new Error('No se puede eliminar una tienda que tiene usuarios o productos asociados');
    }

    await prisma.tienda.delete({ where: { id: parseInt(id) } });
    res.json({ success: true, message: 'Tienda eliminada correctamente' });
  } catch (error) {
    next(error);
  }
};
