const prisma = require('../config/database');
const { hashPassword, comparePassword, validatePasswordStrength } = require('../utils/password.utils');
const { generateToken, generateRefreshToken, verifyToken } = require('../utils/jwt.utils');
const { generateSecret, generateQRCode, verifyTOTP } = require('../utils/mfa.utils');
const { registerSchema, loginSchema, mfaVerifySchema } = require('../validators/auth.validator');

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;
const MAX_MFA_ATTEMPTS = 3;

exports.register = async (req, res, next) => {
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

    // Asignar rol Empleado por defecto
    const empleadoRole = await prisma.rol.findUnique({ where: { nombre: 'Empleado' } });

    const newUser = await prisma.usuario.create({
      data: {
        email: data.email,
        password_hash: hashedPassword,
        nombre_completo: data.nombre_completo,
        tienda_id: data.tienda_id,
        roles: empleadoRole ? {
          create: [{ rol_id: empleadoRole.id }]
        } : undefined
      },
    });

    res.status(201).json({ 
      success: true, 
      message: 'Usuario registrado correctamente',
      data: { id: newUser.id, email: newUser.email }
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);

    const user = await prisma.usuario.findUnique({ 
      where: { email: data.email },
      include: { roles: { include: { rol: true } } }
    });

    if (!user) {
      return res.status(401).json({ success: false, error: 'Credenciales inválidas' });
    }

    if (!user.activo) {
      return res.status(401).json({ success: false, error: 'Cuenta desactivada' });
    }

    if (user.bloqueado_hasta && new Date() < new Date(user.bloqueado_hasta)) {
      return res.status(403).json({ success: false, error: 'Cuenta temporalmente bloqueada por múltiples intentos fallidos' });
    }

    const isMatch = await comparePassword(data.password, user.password_hash);

    if (!isMatch) {
      const intentos = user.intentos_fallidos + 1;
      const updateData = { intentos_fallidos: intentos };
      
      if (intentos >= MAX_LOGIN_ATTEMPTS) {
        updateData.bloqueado_hasta = new Date(Date.now() + LOCKOUT_MINUTES * 60000);
      }
      
      await prisma.usuario.update({ where: { id: user.id }, data: updateData });
      
      return res.status(401).json({ success: false, error: 'Credenciales inválidas' });
    }

    // Reset attempts on successful login
    if (user.intentos_fallidos > 0) {
      await prisma.usuario.update({ where: { id: user.id }, data: { intentos_fallidos: 0, bloqueado_hasta: null } });
    }

    const roles = user.roles.map(r => r.rol.nombre);
    const tokenPayload = { userId: user.id, email: user.email, roles, tienda_id: user.tienda_id };

    if (user.mfa_habilitado) {
      // Require MFA verification
      const tempToken = generateToken({ ...tokenPayload, mfaPending: true }, '5m');
      return res.json({ 
        success: true, 
        data: { mfa_required: true, temp_token: tempToken } 
      });
    }

    const accessToken = generateToken(tokenPayload);
    
    // Log action
    await prisma.auditLog.create({
      data: { usuario_id: user.id, accion: 'LOGIN', recurso: 'auth' }
    });

    res.json({ 
      success: true, 
      data: { 
        token: accessToken, 
        user: { id: user.id, email: user.email, nombre_completo: user.nombre_completo, roles, tienda_id: user.tienda_id } 
      } 
    });
  } catch (error) {
    next(error);
  }
};

exports.mfaVerify = async (req, res, next) => {
  try {
    const data = mfaVerifySchema.parse(req.body);
    let decoded;
    
    try {
      decoded = verifyToken(data.tempToken);
    } catch (e) {
      return res.status(401).json({ success: false, error: 'Token temporal inválido o expirado' });
    }

    if (!decoded.mfaPending) {
      return res.status(400).json({ success: false, error: 'Token inválido para esta operación' });
    }

    const user = await prisma.usuario.findUnique({ where: { id: decoded.userId } });
    
    if (!user || !user.mfa_habilitado) {
      return res.status(400).json({ success: false, error: 'MFA no está habilitado para este usuario' });
    }

    const isValid = await verifyTOTP(user.mfa_secret, data.code);

    if (!isValid) {
      // Could implement MFA attempt tracking here
      return res.status(401).json({ success: false, error: 'Código MFA incorrecto' });
    }

    const accessToken = generateToken({ 
      userId: user.id, 
      email: user.email, 
      roles: decoded.roles, 
      tienda_id: user.tienda_id 
    });

    await prisma.auditLog.create({
      data: { usuario_id: user.id, accion: 'MFA_VERIFY', recurso: 'auth' }
    });

    res.json({ 
      success: true, 
      data: { 
        token: accessToken, 
        user: { id: user.id, email: user.email, nombre_completo: user.nombre_completo, roles: decoded.roles, tienda_id: user.tienda_id } 
      } 
    });

  } catch (error) {
    next(error);
  }
};

exports.mfaSetup = async (req, res, next) => {
  try {
    const user = await prisma.usuario.findUnique({ where: { id: req.user.userId } });
    
    if (user.mfa_habilitado) {
      return res.status(400).json({ success: false, error: 'MFA ya está habilitado' });
    }

    const secret = generateSecret();
    const qrCode = await generateQRCode(user.email, secret);

    await prisma.usuario.update({
      where: { id: user.id },
      data: { mfa_secret: secret } // Only storing secret, not enabling yet
    });

    res.json({ 
      success: true, 
      data: { qrCode, secret } 
    });
  } catch (error) {
    next(error);
  }
};

exports.mfaEnable = async (req, res, next) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ success: false, error: 'Código requerido' });

    const user = await prisma.usuario.findUnique({ where: { id: req.user.userId } });
    
    if (user.mfa_habilitado) {
      return res.status(400).json({ success: false, error: 'MFA ya está habilitado' });
    }

    if (!user.mfa_secret) {
      return res.status(400).json({ success: false, error: 'MFA no configurado' });
    }

    const isValid = await verifyTOTP(user.mfa_secret, code);

    if (!isValid) {
      return res.status(400).json({ success: false, error: 'Código MFA incorrecto' });
    }

    await prisma.usuario.update({
      where: { id: user.id },
      data: { mfa_habilitado: true }
    });

    res.json({ success: true, message: 'MFA habilitado correctamente' });
  } catch (error) {
    next(error);
  }
};
