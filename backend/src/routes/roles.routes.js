const express = require('express');
const rolesController = require('../controllers/roles.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/rbac.middleware');

const router = express.Router();

// All role routes require authentication
router.use(authMiddleware);

// Only Admin can manage roles
router.get('/', requireRole('Admin', 'Auditor'), rolesController.getRoles);
router.get('/:id', requireRole('Admin', 'Auditor'), rolesController.getRol);
router.post('/', requireRole('Admin'), rolesController.createRol);
router.put('/:id', requireRole('Admin'), rolesController.updateRol);
router.delete('/:id', requireRole('Admin'), rolesController.deleteRol);

module.exports = router;
