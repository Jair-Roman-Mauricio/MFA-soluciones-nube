const express = require('express');
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/mfa/verify', authController.mfaVerify);

// Protected routes
router.post('/mfa/setup', authMiddleware, authController.mfaSetup);
router.post('/mfa/enable', authMiddleware, authController.mfaEnable);

module.exports = router;
