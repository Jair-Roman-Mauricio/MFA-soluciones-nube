const prisma = require('../config/database');
const { NotFoundError, ConflictError } = require('../utils/errors');
const { createRolSchema } = require('../validators/roles.validator');

exports.getRoles = async (req, res, next) => {
  try {
    const roles = await prisma.rol.findMany({
      orderBy: { nombre: 'asc' }
    });
    res.json({ success: true, data: roles });
  } catch (error) {
    next(error);
  }
};

exports.getRol = async (req, res, next) => {
  try {
    const { id } = req.params;
    const rol = await prisma.rol.findUnique({ where: { id: parseInt(id) } });
    if (!rol) throw new NotFoundError('Rol no encontrado');
    res.json({ success: true, data: rol });
  } catch (error) {
    next(error);
  }
};

exports.createRol = async (req, res, next) => {
  try {
    const data = createRolSchema.parse(req.body);
    
    const existing = await prisma.rol.findUnique({ where: { nombre: data.nombre } });
    if (existing) throw new ConflictError('El nombre del rol ya existe');

    const rol = await prisma.rol.create({ data });
    res.status(201).json({ success: true, data: rol });
  } catch (error) {
    next(error);
  }
};

exports.updateRol = async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = createRolSchema.parse(req.body);

    const rol = await prisma.rol.findUnique({ where: { id: parseInt(id) } });
    if (!rol) throw new NotFoundError('Rol no encontrado');

    const updated = await prisma.rol.update({
      where: { id: parseInt(id) },
      data
    });
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

exports.deleteRol = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Check if roles is assigned to any user
    const assigned = await prisma.usuarioRol.findFirst({
      where: { rol_id: parseInt(id) }
    });
    
    if (assigned) throw new ConflictError('No se puede eliminar un rol que está asignado a usuarios');

    await prisma.rol.delete({ where: { id: parseInt(id) } });
    res.json({ success: true, message: 'Rol eliminado correctamente' });
  } catch (error) {
    next(error);
  }
};
