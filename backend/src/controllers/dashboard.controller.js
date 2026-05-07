const prisma = require('../config/database');

exports.getStats = async (req, res, next) => {
  try {
    const { roles, tienda_id } = req.user;

    const [totalProducts, totalTiendas, totalUsers, recentAudit] = await Promise.all([
      prisma.producto.count({
        where: (!roles.includes('Admin') && !roles.includes('Auditor')) ? { tienda_id } : {}
      }),
      prisma.tienda.count({
        where: (!roles.includes('Admin') && !roles.includes('Auditor')) ? { id: tienda_id } : {}
      }),
      prisma.usuario.count({
        where: (!roles.includes('Admin') && !roles.includes('Auditor')) ? { tienda_id } : {}
      }),
      prisma.auditLog.findMany({
        take: 5,
        orderBy: { fecha: 'desc' },
        include: { usuario: { select: { nombre_completo: true } } }
      })
    ]);

    res.json({
      success: true,
      data: {
        totalProducts,
        totalTiendas,
        totalUsers,
        recentAudit,
        mfaEnabled: req.user.mfa_habilitado
      }
    });
  } catch (error) {
    next(error);
  }
};
