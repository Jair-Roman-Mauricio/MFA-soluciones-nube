const { z } = require('zod');

const createRolSchema = z.object({
  nombre: z.string().min(2).max(50),
  descripcion: z.string().optional(),
});

module.exports = {
  createRolSchema,
};
