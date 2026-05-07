import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Table, TableRow, TableCell } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { productsService } from '../services/products.service';
import { tiendasService } from '../services/tiendas.service';
import { useAuthStore } from '../stores/authStore';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [tiendas, setTiendas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');
  const [currentProduct, setCurrentProduct] = useState({
    nombre: '', descripcion: '', precio: '', stock: 0,
    categoria: '', tienda_id: '', es_premium: false,
  });
  const { user } = useAuthStore();

  const roles = user?.roles || [];
  const isAdmin = roles.includes('Admin');
  const isGerente = roles.includes('Gerente');
  const isEmpleado = roles.includes('Empleado');
  const isAuditor = roles.includes('Auditor');
  const canCreate = isAdmin || isGerente;
  const canDelete = isAdmin || isGerente;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [prodRes, tiendasRes] = await Promise.all([
        productsService.getProducts(),
        tiendasService.getTiendas(),
      ]);
      setProducts(prodRes.data.data);
      setTiendas(tiendasRes.data.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...currentProduct,
        precio: parseFloat(currentProduct.precio),
        stock: parseInt(currentProduct.stock),
        tienda_id: parseInt(currentProduct.tienda_id),
      };

      if (isEditing) {
        // Filter payload to only include allowed fields based on role
        const updatePayload = {};
        const fieldsToSync = ['nombre', 'descripcion', 'precio', 'stock', 'categoria', 'es_premium'];
        
        fieldsToSync.forEach(field => {
          if (canEditField(field) && payload[field] !== undefined) {
            updatePayload[field] = payload[field];
          }
        });

        await productsService.updateProduct(currentProduct.id, updatePayload);
      } else {
        await productsService.createProduct(payload);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar producto');
    }
  };

  const handleEdit = (product) => {
    setCurrentProduct({
      ...product,
      precio: product.precio.toString(),
      tienda_id: product.tienda_id?.toString() || '',
    });
    setIsEditing(true);
    setIsModalOpen(true);
    setError('');
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este producto?')) {
      try {
        await productsService.deleteProduct(id);
        fetchData();
      } catch (err) {
        alert(err.response?.data?.error || 'Error al eliminar');
      }
    }
  };

  const openCreateModal = () => {
    setCurrentProduct({
      nombre: '', descripcion: '', precio: '',
      stock: 0, categoria: '',
      tienda_id: isAdmin ? '' : (user?.tienda_id?.toString() || ''),
      es_premium: false,
    });
    setIsEditing(false);
    setIsModalOpen(true);
    setError('');
  };

  // Determine which fields are editable based on role
  const canEditField = (fieldName) => {
    if (isAdmin) return true;
    if (isGerente) return true; // Gerente can now edit everything in their tienda
    if (isEmpleado) return fieldName === 'stock';
    return false;
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-ghost-white tracking-tight">Inventario de Productos</h1>
          <p className="text-whisper-blue opacity-70 mt-1">
            {isAdmin ? 'Vista completa — todas las tiendas' :
             isAuditor ? 'Vista de auditoría — solo lectura' :
             `Mostrando productos de tu tienda`}
          </p>
        </div>
        {canCreate && (
          <Button variant="primary" onClick={openCreateModal}>
            Agregar Producto
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-violet"></div>
        </div>
      ) : (
        <Table headers={isAuditor ? ['Producto', 'Categoría', 'Precio', 'Stock', 'Tienda', 'Tipo'] : ['Producto', 'Categoría', 'Precio', 'Stock', 'Tienda', 'Tipo', 'Acciones']}>
          {products.map((p) => (
            <TableRow key={p.id}>
              <TableCell>
                <div>
                  <p className="font-bold text-ghost-white">{p.nombre}</p>
                  <p className="text-[11px] text-whisper-blue opacity-50 line-clamp-1">{p.descripcion}</p>
                </div>
              </TableCell>
              <TableCell>{p.categoria || '—'}</TableCell>
              <TableCell className="font-mono text-celestial-light">
                S/ {parseFloat(p.precio).toFixed(2)}
              </TableCell>
              <TableCell>
                <span className={`font-mono font-bold ${parseInt(p.stock) < 5 ? 'text-red-400' : 'text-green-400'}`}>
                  {p.stock}
                </span>
              </TableCell>
              <TableCell className="text-xs">{p.tienda?.nombre || '—'}</TableCell>
              <TableCell>
                {p.es_premium ? (
                  <Badge variant="premium">
                    ★ Premium
                  </Badge>
                ) : (
                  <Badge variant="default">Estándar</Badge>
                )}
              </TableCell>
              {!isAuditor && (
                <TableCell>
                  <div className="flex gap-2">
                    {(isAdmin || isGerente || isEmpleado) && (
                      <button
                        onClick={() => handleEdit(p)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-celestial-light transition-colors text-xs"
                      >
                        Editar
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors text-xs"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))}
        </Table>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEditing ? 'Editar Producto' : 'Agregar Producto'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-whisper-blue mb-1">Nombre</label>
            <Input
              value={currentProduct.nombre}
              onChange={(e) => setCurrentProduct({ ...currentProduct, nombre: e.target.value })}
              placeholder="Nombre del producto"
              required
              disabled={isEditing && !canEditField('nombre')}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-whisper-blue mb-1">Descripción</label>
            <textarea
              className="w-full bg-[rgba(199,211,234,0.06)] border border-ghost-white/20 text-ghost-white placeholder-whisper-blue px-3 py-2.5 rounded-sm focus:border-celestial-light focus:outline-none transition-colors duration-200 min-h-[80px] disabled:opacity-40"
              value={currentProduct.descripcion}
              onChange={(e) => setCurrentProduct({ ...currentProduct, descripcion: e.target.value })}
              placeholder="Descripción del producto"
              disabled={isEditing && !canEditField('descripcion')}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-whisper-blue mb-1">Precio (S/)</label>
              <Input
                type="number"
                step="0.01"
                value={currentProduct.precio}
                onChange={(e) => setCurrentProduct({ ...currentProduct, precio: e.target.value })}
                placeholder="0.00"
                required
                disabled={isEditing && !canEditField('precio')}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-whisper-blue mb-1">Stock</label>
              <Input
                type="number"
                value={currentProduct.stock}
                onChange={(e) => setCurrentProduct({ ...currentProduct, stock: e.target.value })}
                placeholder="0"
                required
                disabled={isEditing && !canEditField('stock')}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-whisper-blue mb-1">Categoría</label>
            <Input
              value={currentProduct.categoria}
              onChange={(e) => setCurrentProduct({ ...currentProduct, categoria: e.target.value })}
              placeholder="Ej: Laptops, Periféricos..."
              disabled={isEditing && !canEditField('categoria')}
            />
          </div>

          {!isEditing && (
            <div>
              <label className="block text-sm font-medium text-whisper-blue mb-1">Tienda</label>
              <select
                className="w-full bg-[rgba(199,211,234,0.06)] border border-ghost-white/20 text-ghost-white px-3 py-2.5 rounded-sm focus:border-celestial-light focus:outline-none transition-colors duration-200 disabled:opacity-40"
                value={currentProduct.tienda_id}
                onChange={(e) => setCurrentProduct({ ...currentProduct, tienda_id: e.target.value })}
                required
                disabled={!isAdmin}
              >
                <option value="">Seleccionar tienda...</option>
                {tiendas.map(t => (
                  <option key={t.id} value={t.id}>{t.nombre}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center gap-2 py-2">
            <input
              type="checkbox"
              id="es-premium"
              checked={currentProduct.es_premium}
              onChange={(e) => setCurrentProduct({ ...currentProduct, es_premium: e.target.checked })}
              className="w-4 h-4 rounded border-white/20 bg-white/5 text-neon-violet"
              disabled={(isEditing && !canEditField('es_premium')) || (!isEditing && isEmpleado)}
            />
            <label htmlFor="es-premium" className="text-sm text-whisper-blue">Producto Premium ★</label>
            {isEmpleado && !isEditing && (
              <span className="text-[10px] text-red-400 ml-2">Empleados no pueden crear productos premium</span>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" variant="cta" className="flex-1">
              {isEditing ? 'Actualizar' : 'Crear Producto'}
            </Button>
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default ProductsPage;
