const { z } = require('zod');

const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
  nombre_completo: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  tienda_id: z.number().int().positive('ID de tienda inválido').optional(),
});

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'La contraseña es requerida'),
});

const mfaVerifySchema = z.object({
  tempToken: z.string().min(1, 'Token temporal requerido'),
  code: z.string().length(6, 'El código debe tener 6 dígitos'),
});

module.exports = {
  registerSchema,
  loginSchema,
  mfaVerifySchema,
};
