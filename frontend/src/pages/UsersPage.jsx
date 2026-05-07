import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Table, TableRow, TableCell } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { usersService } from '../services/users.service';
import { rolesService } from '../services/roles.service';
import { tiendasService } from '../services/tiendas.service';
import { useAuthStore } from '../stores/authStore';
import { Input } from '../components/ui/Input';

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [allRoles, setAllRoles] = useState([]);
  const [tiendas, setTiendas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newUser, setNewUser] = useState({ email: '', password: '', nombre_completo: '', tienda_id: '', rol_id: '' });
  const [formError, setFormError] = useState('');
  const { user: currentUser } = useAuthStore();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, rolesRes, tiendasRes] = await Promise.all([
        usersService.getUsers(),
        rolesService.getRoles(),
        tiendasService.getTiendas()
      ]);
      setUsers(usersRes.data.data);
      setAllRoles(rolesRes.data.data);
      setTiendas(tiendasRes.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (user) => {
    try {
      await usersService.updateStatus(user.id, !user.activo);
      fetchData();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleAssignRole = async (userId, rolId) => {
    try {
      await usersService.assignRole(userId, rolId);
      await fetchData();
      // Sync selectedUser
      const updatedUser = await usersService.getUser(userId);
      setSelectedUser(updatedUser.data.data);
    } catch (error) {
      alert('Error al asignar rol');
    }
  };

  const handleRemoveRole = async (userId, rolId) => {
    try {
      await usersService.removeRole(userId, rolId);
      await fetchData();
      // Sync selectedUser
      const updatedUser = await usersService.getUser(userId);
      setSelectedUser(updatedUser.data.data);
    } catch (error) {
      alert('Error al remover rol');
    }
  };

  const openRolesModal = (user) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      const payload = {
        ...newUser,
        tienda_id: newUser.tienda_id ? parseInt(newUser.tienda_id) : undefined,
        rol_id: newUser.rol_id ? parseInt(newUser.rol_id) : undefined
      };
      await usersService.createUser(payload);
      setIsCreateModalOpen(false);
      setNewUser({ email: '', password: '', nombre_completo: '', tienda_id: '', rol_id: '' });
      fetchData();
    } catch (error) {
      setFormError(error.response?.data?.error || 'Error al crear usuario');
    }
  };

  const isAdmin = currentUser?.roles?.includes('Admin');

  return (
    <DashboardLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-ghost-white tracking-tight">Gestión de Usuarios</h1>
          <p className="text-whisper-blue opacity-70 mt-1">Administra el personal y sus niveles de acceso.</p>
        </div>
        {isAdmin && (
          <Button variant="cta" onClick={() => setIsCreateModalOpen(true)}>
            + Nuevo Usuario
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-violet"></div>
        </div>
      ) : (
        <Table headers={['Usuario', 'Tienda', 'Roles', 'Estado', 'Acciones']}>
          {users.map((u) => (
            <TableRow key={u.id}>
              <TableCell>
                <div>
                  <p className="font-bold text-ghost-white">{u.nombre_completo}</p>
                  <p className="text-xs text-whisper-blue opacity-60">{u.email}</p>
                </div>
              </TableCell>
              <TableCell>{u.tienda?.nombre || <span className="opacity-30 italic">Sin tienda</span>}</TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {u.roles.map(ur => (
                    <Badge key={ur.rol.id} variant="secondary">
                      {ur.rol.nombre}
                    </Badge>
                  ))}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant={u.activo ? 'success' : 'danger'}>
                  {u.activo ? 'Activo' : 'Inactivo'}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  {isAdmin && (
                    <>
                      <button 
                        onClick={() => openRolesModal(u)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-celestial-light transition-colors text-xs"
                      >
                        Gestionar Roles
                      </button>
                      <button 
                        onClick={() => handleToggleStatus(u)}
                        className={`p-2 rounded-lg transition-colors text-xs ${u.activo ? 'bg-orange-500/10 text-orange-400' : 'bg-green-500/10 text-green-400'}`}
                      >
                        {u.activo ? 'Desactivar' : 'Activar'}
                      </button>
                    </>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </Table>
      )}

      {/* Modal para Gestionar Roles */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={`Gestionar Roles: ${selectedUser?.nombre_completo}`}
      >
        <div className="space-y-6">
          <div>
            <h4 className="text-sm font-semibold text-whisper-blue mb-3 uppercase tracking-wider">Roles Asignados</h4>
            <div className="flex flex-wrap gap-2">
              {selectedUser?.roles.length > 0 ? (
                selectedUser.roles.map(ur => (
                  <div key={ur.rol.id} className="flex items-center gap-2 bg-neon-violet/20 text-neon-violet px-3 py-1.5 rounded-full border border-neon-violet/30">
                    <span className="text-xs font-bold uppercase">{ur.rol.nombre}</span>
                    <button 
                      onClick={() => handleRemoveRole(selectedUser.id, ur.rol.id)}
                      className="hover:text-ghost-white transition-colors"
                    >
                      ×
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-sm text-whisper-blue opacity-50 italic">Sin roles asignados</p>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-whisper-blue mb-3 uppercase tracking-wider">Asignar Nuevo Rol</h4>
            <div className="grid grid-cols-2 gap-2">
              {allRoles
                .filter(role => !selectedUser?.roles.some(ur => ur.rol.id === role.id))
                .map(role => (
                  <button
                    key={role.id}
                    onClick={() => handleAssignRole(selectedUser.id, role.id)}
                    className="flex flex-col items-start p-3 rounded-xl bg-white/5 border border-white/10 hover:border-neon-violet/50 hover:bg-white/10 transition-all text-left"
                  >
                    <span className="text-sm font-bold text-ghost-white">{role.nombre}</span>
                    <span className="text-[10px] text-whisper-blue opacity-60 line-clamp-1">{role.descripcion}</span>
                  </button>
                ))
              }
            </div>
          </div>

          <div className="pt-4">
            <Button variant="secondary" className="w-full" onClick={() => setIsModalOpen(false)}>
              Cerrar
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal para Crear Usuario */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Crear Nuevo Usuario"
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          {formError && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-xs animate-shake">
              {formError}
            </div>
          )}
          
          <div className="space-y-1">
            <label className="text-[10px] font-black text-[#9da7ba] uppercase tracking-[0.2em] ml-1">Nombre Completo</label>
            <Input
              placeholder="Ej: Juan Pérez"
              value={newUser.nombre_completo}
              onChange={(e) => setNewUser({...newUser, nombre_completo: e.target.value})}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-[#9da7ba] uppercase tracking-[0.2em] ml-1">Email</label>
            <Input
              type="email"
              placeholder="juan@techstore.com"
              value={newUser.email}
              onChange={(e) => setNewUser({...newUser, email: e.target.value})}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-[#9da7ba] uppercase tracking-[0.2em] ml-1">Contraseña</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={newUser.password}
              onChange={(e) => setNewUser({...newUser, password: e.target.value})}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-[#9da7ba] uppercase tracking-[0.2em] ml-1">Tienda Asignada</label>
            <select
              className="w-full bg-[rgba(199,211,234,0.06)] border border-[rgba(186,215,247,0.12)] rounded-xl px-4 py-3 text-sm text-ghost-white focus:border-[#b6d9fc] outline-none transition-all"
              value={newUser.tienda_id}
              onChange={(e) => setNewUser({...newUser, tienda_id: e.target.value})}
            >
              <option value="">Sin tienda (Admin Global)</option>
              {tiendas.map(t => (
                <option key={t.id} value={t.id}>{t.nombre}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-[#9da7ba] uppercase tracking-[0.2em] ml-1">Rol Inicial</label>
            <select
              className="w-full bg-[rgba(199,211,234,0.06)] border border-[rgba(186,215,247,0.12)] rounded-xl px-4 py-3 text-sm text-ghost-white focus:border-[#b6d9fc] outline-none transition-all"
              value={newUser.rol_id}
              onChange={(e) => setNewUser({...newUser, rol_id: e.target.value})}
              required
            >
              <option value="">Seleccionar rol...</option>
              {allRoles.map(r => (
                <option key={r.id} value={r.id}>{r.nombre}</option>
              ))}
            </select>
          </div>

          <div className="pt-6 flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setIsCreateModalOpen(false)}>
              Cancelar
            </Button>
            <Button variant="cta" className="flex-1" type="submit">
              Crear Usuario
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default UsersPage;
