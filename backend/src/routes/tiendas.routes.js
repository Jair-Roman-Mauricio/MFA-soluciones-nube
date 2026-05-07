const express = require('express');
const tiendasController = require('../controllers/tiendas.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/rbac.middleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', tiendasController.getTiendas); // Any auth user can list tiendas
router.get('/:id', tiendasController.getTienda);

// Only Admin can manage tiendas
router.post('/', requireRole('Admin'), tiendasController.createTienda);
router.put('/:id', requireRole('Admin'), tiendasController.updateTienda);
router.delete('/:id', requireRole('Admin'), tiendasController.deleteTienda);

module.exports = router;
