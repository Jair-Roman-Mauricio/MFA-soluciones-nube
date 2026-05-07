const { evaluateProductPolicy } = require('../utils/policy-engine');
const { ForbiddenError } = require('../utils/errors');

/**
 * ABAC middleware factory for product operations.
 * @param {string} action - The ABAC action: SELECT, INSERT, UPDATE, DELETE
 */
const evaluatePolicy = (action) => {
  return async (req, res, next) => {
    try {
      const user = req.user;
      const resource = req.product || null; // Loaded by loadProduct middleware
      const requestBody = req.body || null;

      const result = evaluateProductPolicy(user, action, resource, requestBody);

      if (!result.allowed) {
        throw new ForbiddenError(result.reason);
      }

      // Store allowed fields for UPDATE operations
      if (result.allowedFields) {
        req.allowedFields = result.allowedFields;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Middleware to load product resource for ABAC evaluation.
 * Must run before evaluatePolicy for UPDATE/DELETE/SELECT by ID.
 */
const loadProduct = (prisma) => {
  return async (req, res, next) => {
    try {
      const { id } = req.params;
      if (!id) return next();

      const product = await prisma.producto.findUnique({
        where: { id: parseInt(id) },
        include: { tienda: true }
      });

      if (!product) {
        return res.status(404).json({ success: false, error: 'Producto no encontrado' });
      }

      req.product = product;
      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  evaluatePolicy,
  loadProduct,
};
