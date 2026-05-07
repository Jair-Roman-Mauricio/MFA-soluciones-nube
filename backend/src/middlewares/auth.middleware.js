const { verifyToken } = require('../utils/jwt.utils');
const prisma = require('../config/database');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: 'Token no proporcionado' });
    }

    const token = authHeader.split(' ')[1];
    
    try {
      const decoded = verifyToken(token);
      
      // Verify user is still active
      const user = await prisma.usuario.findUnique({
        where: { id: decoded.userId },
        select: { activo: true, mfa_habilitado: true }
      });
      
      if (!user) {
        return res.status(401).json({ success: false, error: 'Usuario no encontrado' });
      }
      
      if (!user.activo) {
        return res.status(401).json({ success: false, error: 'Usuario desactivado' });
      }

      req.user = { ...decoded, mfa_habilitado: user.mfa_habilitado };
      next();
    } catch (error) {
      return res.status(401).json({ success: false, error: error.message });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = authMiddleware;
