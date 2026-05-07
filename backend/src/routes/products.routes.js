const express = require('express');
const productsController = require('../controllers/products.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { evaluatePolicy, loadProduct } = require('../middlewares/abac.middleware');
const { requireRole } = require('../middlewares/rbac.middleware');
const prisma = require('../config/database');

const router = express.Router();

// All product routes require authentication
router.use(authMiddleware);

// Static routes MUST come before parameterized routes
// GET /api/products/audit/logs — Audit log (Admin + Auditor only)
router.get('/audit/logs', requireRole('Admin', 'Auditor'), productsController.getAuditLogs);

// GET /api/products — list filtered by ABAC (tienda scope)
router.get('/', productsController.getProducts);

// POST /api/products — with ABAC INSERT evaluation
router.post('/', evaluatePolicy('INSERT'), productsController.createProduct);

// GET /api/products/:id — with ABAC SELECT evaluation
router.get('/:id', loadProduct(prisma), evaluatePolicy('SELECT'), productsController.getProduct);

// PUT /api/products/:id — with ABAC UPDATE evaluation (load product first for tienda check)
router.put('/:id', loadProduct(prisma), evaluatePolicy('UPDATE'), productsController.updateProduct);

// DELETE /api/products/:id — with ABAC DELETE evaluation
router.delete('/:id', loadProduct(prisma), evaluatePolicy('DELETE'), productsController.deleteProduct);

module.exports = router;
