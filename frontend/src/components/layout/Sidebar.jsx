import React from 'react';
import { NavLink, useNavigate } from 'react-router';
import { useAuthStore } from '../../stores/authStore';

export const Sidebar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', roles: ['Admin', 'Gerente', 'Empleado', 'Auditor'] },
    { name: 'Productos', path: '/products', roles: ['Admin', 'Gerente', 'Empleado', 'Auditor'] },
    { name: 'Reportes', path: '/reports', roles: ['Admin', 'Gerente', 'Auditor'] },
    { name: 'Tiendas', path: '/tiendas', roles: ['Admin', 'Auditor'] },
    { name: 'Usuarios', path: '/users', roles: ['Admin', 'Auditor'] },
    { name: 'Roles', path: '/roles', roles: ['Admin', 'Auditor'] },
    { name: 'Auditoría', path: '/audit', roles: ['Admin', 'Auditor'] },
  ];

  const filteredItems = navItems.filter(item => 
    item.roles.some(role => user?.roles?.includes(role))
  );

  return (
    <aside className="w-64 min-h-screen bg-midnight-abyss border-r border-white/10 flex flex-col relative z-20">
      <div className="p-6">
        <h2 className="text-2xl font-display font-bold text-ghost-white tracking-tight">
          Tech<span className="text-neon-violet">Store</span>
        </h2>
        <p className="text-xs text-whisper-blue mt-1 uppercase tracking-widest font-medium opacity-60">Inventory v1.0</p>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {filteredItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              flex items-center px-4 py-3 rounded-xl transition-all duration-200 group
              ${isActive 
                ? 'bg-neon-violet/10 text-celestial-light border border-neon-violet/20' 
                : 'text-whisper-blue hover:bg-white/5 hover:text-ghost-white'}
            `}
          >
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="bg-white/5 rounded-2xl p-4 mb-4">
          <p className="text-sm font-semibold text-ghost-white truncate">{user?.nombre_completo}</p>
          <p className="text-xs text-whisper-blue truncate opacity-70">{user?.email}</p>
          <div className="flex flex-wrap gap-1 mt-2">
            {user?.roles?.map(role => (
              <span key={role} className="px-1.5 py-0.5 rounded-full bg-neon-violet/20 text-neon-violet text-[10px] font-bold uppercase tracking-tighter">
                {role}
              </span>
            ))}
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center px-4 py-2.5 rounded-xl border border-white/10 text-whisper-blue hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 transition-all duration-200 font-medium text-sm"
        >
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
};
