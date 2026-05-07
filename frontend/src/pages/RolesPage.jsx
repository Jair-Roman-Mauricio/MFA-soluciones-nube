import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Table, TableRow, TableCell } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { useAuthStore } from '../stores/authStore';

const RolesPage = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentRole, setCurrentRole] = useState({ nombre: '', descripcion: '' });
  const [isEditing, setIsEditing] = useState(false);
  const { user } = useAuthStore();
  const isAdmin = user?.roles?.includes('Admin');

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const response = await rolesService.getRoles();
      setRoles(response.data.data);
    } catch (error) {
      console.error('Error fetching roles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    try {
      if (isEditing) {
        await rolesService.updateRol(currentRole.id, currentRole);
      } else {
        await rolesService.createRol(currentRole);
      }
      setIsModalOpen(false);
      setCurrentRole({ nombre: '', descripcion: '' });
      fetchRoles();
    } catch (error) {
      console.error('Error saving role:', error);
    }
  };

  const handleEdit = (rol) => {
    if (!isAdmin) return;
    setCurrentRole(rol);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!isAdmin) return;
    if (window.confirm('¿Estás seguro de eliminar este rol?')) {
      try {
        await rolesService.deleteRol(id);
        fetchRoles();
      } catch (error) {
        alert(error.response?.data?.error || 'Error al eliminar');
      }
    }
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-ghost-white tracking-tight">Gestión de Roles</h1>
          <p className="text-whisper-blue opacity-70 mt-1">Define y administra los niveles de acceso del sistema.</p>
        </div>
        {isAdmin && (
          <Button 
            variant="primary" 
            onClick={() => {
              setCurrentRole({ nombre: '', descripcion: '' });
              setIsEditing(false);
              setIsModalOpen(true);
            }}
          >
            Crear Nuevo Rol
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-violet"></div>
        </div>
      ) : (
        <Table headers={isAdmin ? ['Nombre', 'Descripción', 'Fecha Creación', 'Acciones'] : ['Nombre', 'Descripción', 'Fecha Creación']}>
          {roles.map((rol) => (
            <TableRow key={rol.id}>
              <TableCell className="font-bold text-celestial-light">{rol.nombre}</TableCell>
              <TableCell className="max-w-xs truncate">{rol.descripcion}</TableCell>
              <TableCell>{new Date(rol.fecha_creacion).toLocaleDateString()}</TableCell>
              {isAdmin && (
                <TableCell>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleEdit(rol)}
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-celestial-light transition-colors text-xs"
                    >
                      Editar
                    </button>
                    <button 
                      onClick={() => handleDelete(rol.id)}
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
        title={isEditing ? 'Editar Rol' : 'Crear Nuevo Rol'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-whisper-blue mb-1">Nombre del Rol</label>
            <Input 
              value={currentRole.nombre}
              onChange={(e) => setCurrentRole({ ...currentRole, nombre: e.target.value })}
              placeholder="Ej: Administrador, Supervisor..."
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-whisper-blue mb-1">Descripción</label>
            <textarea 
              className="w-full bg-[rgba(199,211,234,0.06)] border border-ghost-white/20 text-ghost-white placeholder-whisper-blue px-3 py-2.5 rounded-sm focus:border-celestial-light focus:outline-none transition-colors duration-200 min-h-[100px]"
              value={currentRole.descripcion}
              onChange={(e) => setCurrentRole({ ...currentRole, descripcion: e.target.value })}
              placeholder="Describe las responsabilidades de este rol..."
            />
          </div>
          <div className="flex gap-3 pt-4">
            <Button type="submit" variant="cta" className="flex-1">
              {isEditing ? 'Actualizar' : 'Crear Rol'}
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

export default RolesPage;
