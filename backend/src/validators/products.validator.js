const { z } = require('zod');

const createProductSchema = z.object({
  nombre: z.string().min(2).max(200),
  descripcion: z.string().optional(),
  precio: z.number().positive(),
  stock: z.number().int().min(0).default(0),
  categoria: z.string().max(100).optional(),
  tienda_id: z.number().int().positive(),
  es_premium: z.boolean().default(false),
});

const updateProductSchema = z.object({
  nombre: z.string().min(2).max(200).optional(),
  descripcion: z.string().optional(),
  precio: z.number().positive().optional(),
  stock: z.number().int().min(0).optional(),
  categoria: z.string().max(100).optional(),
  es_premium: z.boolean().optional(),
});

module.exports = {
  createProductSchema,
  updateProductSchema,
};
