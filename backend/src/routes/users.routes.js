const express = require('express');
const usersController = require('../controllers/users.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/rbac.middleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', requireRole('Admin', 'Gerente', 'Auditor'), usersController.getUsers);
router.post('/', requireRole('Admin'), usersController.createUser);
router.get('/:id', requireRole('Admin', 'Gerente', 'Auditor'), usersController.getUser);

// Only Admin can assign/remove roles or change status
router.post('/:id/roles', requireRole('Admin'), usersController.assignRole);
router.delete('/:id/roles/:rol_id', requireRole('Admin'), usersController.removeRole);
router.patch('/:id/status', requireRole('Admin'), usersController.updateUserStatus);

module.exports = router;
