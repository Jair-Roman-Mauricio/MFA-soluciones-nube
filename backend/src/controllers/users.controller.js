const prisma = require('../config/database');
const { NotFoundError, ForbiddenError } = require('../utils/errors');
const { hashPassword, validatePasswordStrength } = require('../utils/password.utils');
const { registerSchema } = require('../validators/auth.validator');

exports.getUsers = async (req, res, next) => {
  try {
    const { tienda_id, roles } = req.user;
    
    let where = {};
    // If not Admin/Auditor, filter by tienda
    if (!roles.includes('Admin') && !roles.includes('Auditor')) {
      where.tienda_id = tienda_id;
    }

    const users = await prisma.usuario.findMany({
      where,
      include: { 
        roles: { include: { rol: true } },
        tienda: true
      },
      orderBy: { fecha_creacion: 'desc' }
    });
    
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

exports.getUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await prisma.usuario.findUnique({
      where: { id: parseInt(id) },
      include: { 
        roles: { include: { rol: true } },
        tienda: true
      }
    });

    if (!user) throw new NotFoundError('Usuario no encontrado');

    // Security check
    if (!req.user.roles.includes('Admin') && !req.user.roles.includes('Auditor')) {
      if (user.tienda_id !== req.user.tienda_id) {
        throw new ForbiddenError('No tienes permiso para ver usuarios de otras tiendas');
      }
    }

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

exports.assignRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rol_id } = req.body;

    if (!rol_id) throw new Error('rol_id es requerido');

    const user = await prisma.usuario.findUnique({ where: { id: parseInt(id) } });
    if (!user) throw new NotFoundError('Usuario no encontrado');

    // Only Admin can assign roles generally
    // Gerente can assign roles to people in their tienda (optional rule)
    
    await prisma.usuarioRol.upsert({
      where: {
        usuario_id_rol_id: {
          usuario_id: parseInt(id),
          rol_id: parseInt(rol_id)
        }
      },
      update: {
        asignado_por_id: req.user.userId,
        fecha_asignacion: new Date()
      },
      create: {
        usuario_id: parseInt(id),
        rol_id: parseInt(rol_id),
        asignado_por_id: req.user.userId
      }
    });

    res.json({ success: true, message: 'Rol asignado correctamente' });
  } catch (error) {
    next(error);
  }
};

exports.removeRole = async (req, res, next) => {
  try {
    const { id, rol_id } = req.params;

    await prisma.usuarioRol.deleteMany({
      where: {
        usuario_id: parseInt(id),
        rol_id: parseInt(rol_id)
      }
    });

    res.json({ success: true, message: 'Rol removido correctamente' });
  } catch (error) {
    next(error);
  }
};

exports.updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { activo } = req.body;

    await prisma.usuario.update({
      where: { id: parseInt(id) },
      data: { activo }
    });

    res.json({ success: true, message: `Usuario ${activo ? 'activado' : 'desactivado'} correctamente` });
  } catch (error) {
    next(error);
  }
};

exports.createUser = async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);

    if (!validatePasswordStrength(data.password)) {
      return res.status(400).json({ 
        success: false, 
        error: 'La contraseña debe tener mínimo 8 caracteres, una mayúscula, un número y un carácter especial' 
      });
    }

    const existingUser = await prisma.usuario.findUnique({ where: { email: data.email } });
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'El email ya está registrado' });
    }

    const hashedPassword = await hashPassword(data.password);
    
    // Default to Empleado if no rol_id provided
    let rol_id = req.body.rol_id;
    if (!rol_id) {
      const empleadoRole = await prisma.rol.findUnique({ where: { nombre: 'Empleado' } });
      if (empleadoRole) rol_id = empleadoRole.id;
    }

    const newUser = await prisma.usuario.create({
      data: {
        email: data.email,
        password_hash: hashedPassword,
        nombre_completo: data.nombre_completo,
        tienda_id: data.tienda_id || null,
        activo: true,
        roles: rol_id ? {
          create: [{ rol_id: parseInt(rol_id), asignado_por_id: req.user.userId }]
        } : undefined
      },
    });

    // Log action
    await prisma.auditLog.create({
      data: { 
        usuario_id: req.user.userId, 
        accion: 'CREATE', 
        recurso: 'usuario',
        recurso_id: newUser.id,
        detalles: { email: newUser.email }
      }
    });

    res.status(201).json({ 
      success: true, 
      message: 'Usuario creado correctamente',
      data: { id: newUser.id, email: newUser.email }
    });
  } catch (error) {
    next(error);
  }
};
