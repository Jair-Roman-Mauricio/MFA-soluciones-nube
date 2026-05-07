import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Table, TableRow, TableCell } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { useAuthStore } from '../stores/authStore';

const TiendasPage = () => {
  const [tiendas, setTiendas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTienda, setCurrentTienda] = useState({ nombre: '', ubicacion: '', activa: true });
  const [isEditing, setIsEditing] = useState(false);
  const { user } = useAuthStore();
  const isAdmin = user?.roles?.includes('Admin');

  useEffect(() => {
    fetchTiendas();
  }, []);

  const fetchTiendas = async () => {
    try {
      const response = await tiendasService.getTiendas();
      setTiendas(response.data.data);
    } catch (error) {
      console.error('Error fetching tiendas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    try {
      if (isEditing) {
        await tiendasService.updateTienda(currentTienda.id, currentTienda);
      } else {
        await tiendasService.createTienda(currentTienda);
      }
      setIsModalOpen(false);
      fetchTiendas();
    } catch (error) {
      alert('Error al guardar tienda');
    }
  };

  const handleEdit = (tienda) => {
    if (!isAdmin) return;
    setCurrentTienda(tienda);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!isAdmin) return;
    if (window.confirm('¿Estás seguro de eliminar esta tienda?')) {
      try {
        await tiendasService.deleteTienda(id);
        fetchTiendas();
      } catch (error) {
        alert(error.response?.data?.error || 'Error al eliminar. Verifique que no tenga usuarios o productos.');
      }
    }
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-ghost-white tracking-tight">Gestión de Tiendas</h1>
          <p className="text-whisper-blue opacity-70 mt-1">Administra las sucursales de TechStore.</p>
        </div>
        {isAdmin && (
          <Button 
            variant="primary" 
            onClick={() => {
              setCurrentTienda({ nombre: '', ubicacion: '', activa: true });
              setIsEditing(false);
              setIsModalOpen(true);
            }}
          >
            Agregar Tienda
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-violet"></div>
        </div>
      ) : (
        <Table headers={isAdmin ? ['Nombre', 'Ubicación', 'Estado', 'Acciones'] : ['Nombre', 'Ubicación', 'Estado']}>
          {tiendas.map((t) => (
            <TableRow key={t.id}>
              <TableCell className="font-bold text-celestial-light">{t.nombre}</TableCell>
              <TableCell>{t.ubicacion}</TableCell>
              <TableCell>
                <Badge variant={t.activa ? 'success' : 'danger'}>
                  {t.activa ? 'Activa' : 'Inactiva'}
                </Badge>
              </TableCell>
              {isAdmin && (
                <TableCell>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleEdit(t)}
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-celestial-light transition-colors text-xs"
                    >
                      Editar
                    </button>
                    <button 
                      onClick={() => handleDelete(t.id)}
                      className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors text-xs"
                    >
                      Eliminar
                    </button>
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
        title={isEditing ? 'Editar Tienda' : 'Agregar Tienda'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-whisper-blue mb-1">Nombre</label>
            <Input 
              value={currentTienda.nombre}
              onChange={(e) => setCurrentTienda({ ...currentTienda, nombre: e.target.value })}
              placeholder="Ej: TechStore Miraflores"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-whisper-blue mb-1">Ubicación</label>
            <Input 
              value={currentTienda.ubicacion}
              onChange={(e) => setCurrentTienda({ ...currentTienda, ubicacion: e.target.value })}
              placeholder="Ej: Av. Larco 123, Lima"
              required
            />
          </div>
          <div className="flex items-center gap-2 py-2">
            <input 
              type="checkbox"
              id="tienda-activa"
              checked={currentTienda.activa}
              onChange={(e) => setCurrentTienda({ ...currentTienda, activa: e.target.checked })}
              className="w-4 h-4 rounded border-white/20 bg-white/5 text-neon-violet focus:ring-neon-violet"
            />
            <label htmlFor="tienda-activa" className="text-sm text-whisper-blue">Tienda activa</label>
          </div>
          <div className="flex gap-3 pt-4">
            <Button type="submit" variant="cta" className="flex-1">
              {isEditing ? 'Actualizar' : 'Crear Tienda'}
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

export default TiendasPage;
