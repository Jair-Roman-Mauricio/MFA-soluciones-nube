const { ForbiddenError, UnauthorizedError } = require('../utils/errors');

/**
 * Middleware factory to restrict access by role.
 * @param {...string} allowedRoles - List of roles allowed to access the route.
 */
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Usuario no autenticado');
      }

      const userRoles = req.user.roles || [];
      const hasPermission = allowedRoles.some(role => userRoles.includes(role));

      if (!hasPermission) {
        throw new ForbiddenError(`Acceso denegado. Se requiere uno de los siguientes roles: ${allowedRoles.join(', ')}`);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  requireRole,
};
