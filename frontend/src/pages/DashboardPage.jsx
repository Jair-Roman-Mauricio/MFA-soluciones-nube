import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { FuturisticBackground } from '../components/ui/FuturisticBackground';
import { dashboardService } from '../services/dashboard.service';
import { useAuthStore } from '../stores/authStore';
import { Link } from 'react-router';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

const StatCard = ({ title, value, gradient, delay }) => (
  <div 
    className={`relative overflow-hidden rounded-[2.5rem] p-10 animate-fade-in-up border border-white/10 group transition-all duration-500 hover:scale-[1.02] bg-gradient-to-br ${gradient}`}
    style={{ 
      boxShadow: 'rgba(0, 0, 0, 0.4) 0px 32px 64px -16px',
      animationDelay: `${delay}ms`,
    }}
  >
    {/* Overlay sutil para profundidad */}
    <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-500"></div>
    
    <div className="relative z-10 flex flex-col justify-between min-h-[250px]">
      <div className="space-y-4">
         <h3 className="text-8xl font-display font-black text-white tracking-tighter leading-none drop-shadow-2xl">{value}</h3>
         <div className="w-4 h-4 rounded-full bg-white drop-shadow-[0_0_15px_rgba(255,255,255,1)]"></div>
      </div>
      <div className="space-y-2">
        <p className="text-3xl font-display font-bold tracking-tighter text-white leading-[1.1] pr-4 drop-shadow-md">{title}</p>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">Inventory Stream</p>
        </div>
      </div>
    </div>
  </div>
);

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const isAdmin = user?.roles?.includes('Admin');
  const isAuditor = user?.roles?.includes('Auditor');
  const isGerente = user?.roles?.includes('Gerente');
  const isEmpleado = user?.roles?.includes('Empleado');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await dashboardService.getStats();
        setStats(response.data.data);
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-violet"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <FuturisticBackground />
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end relative z-10 gap-4">
        <div>
          <h1 className="text-4xl font-display font-bold text-ghost-white tracking-tight">
            Bienvenido, <span className="text-celestial-light">{user?.nombre_completo.split(' ')[0]}</span>
          </h1>
          <p className="text-arctic-mist opacity-70 mt-1">
            {isAdmin ? 'Panel de Control Global' : 
             isAuditor ? 'Panel de Auditoría de Sistemas' :
             `Gestión de Inventario — Tienda ${user?.tienda_id || ''}`}
          </p>
        </div>
        <div className="flex gap-3">
           <Link to="/products">
             <Button variant="secondary" className="px-6">Ver Inventario</Button>
           </Link>
           {(isAdmin || isAuditor) && (
             <Link to="/audit-log">
               <Button variant="cta" className="px-6">Historial de Auditoría</Button>
             </Link>
           )}
        </div>
      </div>

      {/* Stats Grid — Dinámico según rol */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 relative z-10">
        <StatCard 
          title={isAdmin || isAuditor ? "Productos globales." : "Productos en tienda."} 
          value={stats?.totalProducts || 0} 
          gradient="from-neon-violet via-[#4f1dfa] to-blue-600"
          delay={100}
        />
        
        {isAdmin || isAuditor ? (
          <StatCard 
            title="Tiendas registradas." 
            value={stats?.totalTiendas || 0} 
            gradient="from-blue-600 via-celestial-light to-blue-400"
            delay={200}
          />
        ) : (
          <StatCard 
            title="Nivel de Stock Total" 
            value={stats?.totalProducts > 0 ? 'Normal' : 'Vacío'} 
            gradient="from-blue-600 via-celestial-light to-blue-400"
            delay={200}
          />
        )}

        <StatCard 
          title={isAdmin || isAuditor ? "Usuarios totales." : "Personal en tienda."} 
          value={stats?.totalUsers || 0} 
          gradient="from-emerald-600 via-teal-400 to-green-300"
          delay={300}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
        {/* Security / MFA Status Card */}
        <div 
          className="bg-[rgba(5,6,15,0.7)] rounded-2xl border border-white/10 p-8 relative overflow-hidden group"
          style={{ boxShadow: 'rgba(216, 236, 248, 0.03) 0px 1px 1px 0px inset' }}
        >
          <div className="absolute top-0 right-0 p-8 text-ghost-white/5 group-hover:text-neon-violet/20 transition-colors duration-500">
             <svg className="w-24 h-24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={0.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
             </svg>
          </div>
          
          <h2 className="text-2xl font-display font-bold text-ghost-white mb-6">Seguridad MFA</h2>
          <div className="flex items-center gap-4 mb-8">
             <div className={`w-3 h-3 rounded-full ${stats?.mfaEnabled ? 'bg-green-500 shadow-[0_0_12px_rgba(34,197,94,0.5)]' : 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.5)]'}`}></div>
             <span className="text-whisper-blue font-medium uppercase tracking-widest text-xs">
                Estado: {stats?.mfaEnabled ? 'Protegido' : 'Vulnerable'}
             </span>
             {stats?.mfaEnabled ? (
               <Badge variant="success">Activado</Badge>
             ) : (
               <Badge variant="danger">Desactivado</Badge>
             )}
          </div>
          
          <p className="text-arctic-mist text-sm leading-relaxed mb-8 max-w-sm">
            La autenticación de doble factor añade una capa extra de seguridad a tu cuenta de TechStore Command Center.
          </p>

          <Link to="/mfa/setup">
            <Button variant={stats?.mfaEnabled ? 'secondary' : 'cta'} className="w-full sm:w-auto">
              {stats?.mfaEnabled ? 'Gestionar MFA' : 'Configurar MFA Ahora'}
            </Button>
          </Link>
        </div>

        {/* Dynamic Second Card */}
        {isAdmin || isAuditor ? (
          <div className="bg-[rgba(186,214,247,0.03)] rounded-2xl border border-white/10 p-8">
            <h2 className="text-2xl font-display font-bold text-ghost-white mb-6">Actividad Reciente</h2>
            <div className="space-y-4">
              {stats?.recentAudit?.map((log, i) => (
                <div key={log.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-all duration-300">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg bg-white/5 text-[10px] font-bold uppercase tracking-tighter ${
                      log.accion === 'CREATE' ? 'text-green-400' : 
                      log.accion === 'UPDATE' ? 'text-blue-400' : 'text-red-400'
                    }`}>
                      {log.accion}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-ghost-white">{log.recurso}</p>
                      <p className="text-[10px] text-whisper-blue opacity-50">{log.usuario.nombre_completo}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-whisper-blue opacity-40">
                    {new Date(log.fecha).toLocaleTimeString()}
                  </span>
                </div>
              ))}
              {(!stats?.recentAudit || stats.recentAudit.length === 0) && (
                <p className="text-sm text-whisper-blue opacity-50 text-center py-10">No hay actividad reciente.</p>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-[rgba(186,214,247,0.03)] rounded-2xl border border-white/10 p-8">
            <h2 className="text-2xl font-display font-bold text-ghost-white mb-6">Accesos Rápidos</h2>
            <div className="grid grid-cols-2 gap-4">
               <Link to="/products" className="p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-neon-violet/30 hover:bg-neon-violet/5 transition-all duration-300 group">
                  <div className="w-10 h-10 rounded-full bg-neon-violet/20 flex items-center justify-center text-neon-violet mb-4 group-hover:scale-110 transition-transform">
                     <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                     </svg>
                  </div>
                  <p className="text-sm font-bold text-ghost-white">Gestionar Stock</p>
                  <p className="text-[10px] text-whisper-blue opacity-50 mt-1">Actualiza inventario</p>
               </Link>
               
               <div className="p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-celestial-light/30 hover:bg-celestial-light/5 transition-all duration-300 group cursor-pointer">
                  <div className="w-10 h-10 rounded-full bg-celestial-light/20 flex items-center justify-center text-celestial-light mb-4 group-hover:scale-110 transition-transform">
                     <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2a4 4 0 014-4h2a4 4 0 014 4v2m-3-22.112A7.5 7.5 0 1115.75 14.25a7.5 7.5 0 01-6.75-10.362z" />
                     </svg>
                  </div>
                  <p className="text-sm font-bold text-ghost-white">Reporte Diario</p>
                  <p className="text-[10px] text-whisper-blue opacity-50 mt-1">Generar PDF</p>
               </div>
            </div>
            
            <div className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/20">
               <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-500">
                     <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.268 14c-.77 1.333.192 3 1.732 3z" />
                     </svg>
                  </div>
                  <div>
                     <p className="text-sm font-bold text-red-400">Alertas de Stock</p>
                     <p className="text-xs text-whisper-blue opacity-70">3 productos requieren reposición inmediata.</p>
                  </div>
               </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;
