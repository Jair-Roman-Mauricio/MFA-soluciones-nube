/**
 * ABAC Policy Engine — Attribute-Based Access Control
 * Evaluates access policies based on user attributes, resource attributes, and action.
 * 
 * ABAC Policy Matrix (from AGENTS.md):
 * 
 * | Acción          | Admin              | Gerente                              | Empleado                               | Auditor           |
 * |-----------------|--------------------|--------------------------------------|----------------------------------------|-------------------|
 * | SELECT productos| ✅ Todos            | 🏪 Su tienda                         | 🏪 Su tienda                            | ✅ Todos (read-only)|
 * | INSERT productos| ✅ Cualquier tienda | 🏪 Su tienda                         | 🏪 Su tienda, ❌ NO premium             | ❌ Sin acceso       |
 * | UPDATE productos| ✅ Todo, todas      | 🏪 Su tienda, ❌ excepto categoría    | 🏪 Su tienda, solo campo `stock`        | ❌ Sin acceso       |
 * | DELETE productos| ✅ Cualquier        | 🏪 Su tienda, ❌ NO premium           | ❌ Sin acceso                            | ❌ Sin acceso       |
 */

/**
 * Evaluates ABAC policy for a given action on a product resource.
 * @param {Object} user - The authenticated user context (from JWT)
 * @param {string} action - The action being performed: SELECT, INSERT, UPDATE, DELETE
 * @param {Object} resource - The product resource being accessed (can be null for INSERT)
 * @param {Object} requestBody - The request body for INSERT/UPDATE operations
 * @returns {{ allowed: boolean, reason?: string, allowedFields?: string[] }}
 */
function evaluateProductPolicy(user, action, resource = null, requestBody = null) {
  const { roles, tienda_id } = user;

  // Admin — full access to everything
  if (roles.includes('Admin')) {
    return { allowed: true };
  }

  switch (action) {
    case 'SELECT':
      return evaluateSelect(roles, tienda_id, resource);
    case 'INSERT':
      return evaluateInsert(roles, tienda_id, requestBody);
    case 'UPDATE':
      return evaluateUpdate(roles, tienda_id, resource, requestBody);
    case 'DELETE':
      return evaluateDelete(roles, tienda_id, resource);
    default:
      return { allowed: false, reason: 'Acción no reconocida' };
  }
}

function evaluateSelect(roles, userTiendaId, resource) {
  if (roles.includes('Auditor')) {
    return { allowed: true }; // Auditor can read all
  }

  if (roles.includes('Gerente') || roles.includes('Empleado')) {
    // Can only see products from their own tienda
    if (resource && resource.tienda_id !== userTiendaId) {
      return { allowed: false, reason: 'Solo puedes ver productos de tu tienda' };
    }
    return { allowed: true };
  }

  return { allowed: false, reason: 'Sin permisos para ver productos' };
}

function evaluateInsert(roles, userTiendaId, requestBody) {
  if (roles.includes('Auditor')) {
    return { allowed: false, reason: 'Auditores no pueden crear productos' };
  }

  if (roles.includes('Gerente')) {
    // Can only create products in their own tienda
    if (requestBody && requestBody.tienda_id && requestBody.tienda_id !== userTiendaId) {
      return { allowed: false, reason: 'Solo puedes crear productos en tu tienda' };
    }
    return { allowed: true };
  }

  if (roles.includes('Empleado')) {
    return { allowed: false, reason: 'Empleados no tienen permisos para crear nuevos productos. Solo pueden consultar y actualizar stock.' };
  }

  return { allowed: false, reason: 'Sin permisos para crear productos' };
}

function evaluateUpdate(roles, userTiendaId, resource, requestBody) {
  if (roles.includes('Auditor')) {
    return { allowed: false, reason: 'Auditores no pueden modificar productos' };
  }

  if (roles.includes('Gerente')) {
    // Can update their tienda's products, now including category
    if (resource && resource.tienda_id !== userTiendaId) {
      return { allowed: false, reason: 'Solo puedes modificar productos de tu tienda' };
    }
    return { allowed: true, allowedFields: ['nombre', 'descripcion', 'precio', 'stock', 'categoria', 'es_premium'] };
  }

  if (roles.includes('Empleado')) {
    // Can only update 'stock' field of their tienda's products
    if (resource && resource.tienda_id !== userTiendaId) {
      return { allowed: false, reason: 'Solo puedes modificar productos de tu tienda' };
    }
    // Check that only stock is being modified
    const attemptedFields = requestBody ? Object.keys(requestBody) : [];
    const disallowedFields = attemptedFields.filter(f => f !== 'stock');
    if (disallowedFields.length > 0) {
      return { allowed: false, reason: `Empleados solo pueden modificar el campo 'stock'. Campos no permitidos: ${disallowedFields.join(', ')}` };
    }
    return { allowed: true, allowedFields: ['stock'] };
  }

  return { allowed: false, reason: 'Sin permisos para actualizar productos' };
}

function evaluateDelete(roles, userTiendaId, resource) {
  if (roles.includes('Auditor')) {
    return { allowed: false, reason: 'Auditores no pueden eliminar productos' };
  }

  if (roles.includes('Gerente')) {
    // Can delete from their tienda, but NOT premium products
    if (resource && resource.tienda_id !== userTiendaId) {
      return { allowed: false, reason: 'Solo puedes eliminar productos de tu tienda' };
    }
    if (resource && resource.es_premium) {
      return { allowed: false, reason: 'Gerentes no pueden eliminar productos premium' };
    }
    return { allowed: true };
  }

  if (roles.includes('Empleado')) {
    return { allowed: false, reason: 'Empleados no pueden eliminar productos' };
  }

  return { allowed: false, reason: 'Sin permisos para eliminar productos' };
}

module.exports = {
  evaluateProductPolicy,
};
