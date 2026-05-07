import React from 'react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { FuturisticBackground } from '../components/ui/FuturisticBackground';
import { useAuthStore } from '../stores/authStore';

import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

const data = [
  { name: 'Lun', ventas: 4000, meta: 2400 },
  { name: 'Mar', ventas: 3000, meta: 1398 },
  { name: 'Mie', ventas: 2000, meta: 9800 },
  { name: 'Jue', ventas: 2780, meta: 3908 },
  { name: 'Vie', ventas: 1890, meta: 4800 },
  { name: 'Sab', ventas: 2390, meta: 3800 },
  { name: 'Dom', ventas: 3490, meta: 4300 },
];

const ReportsPage = () => {
  const { user } = useAuthStore();

  return (
    <DashboardLayout>
      <FuturisticBackground />
      <div className="relative z-10">
        <div className="mb-10">
          <h1 className="text-4xl font-display font-bold text-ghost-white tracking-tight">Reportes de Ubicación</h1>
          <p className="text-arctic-mist opacity-70 mt-1">
            Análisis de rendimiento para: <span className="text-neon-violet font-bold">TechStore {user?.tienda_id ? `Tienda ${user.tienda_id}` : 'Global'}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="bg-[rgba(186,214,247,0.03)] rounded-2xl border border-white/10 p-8">
              <h2 className="text-xl font-display font-bold text-ghost-white mb-6">Tendencia de Ventas (S/)</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data}>
                    <defs>
                      <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#663af3" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#663af3" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#9da7ba', fontSize: 12 }} 
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#9da7ba', fontSize: 12 }} 
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#05060f', 
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                      }}
                      itemStyle={{ color: '#d8ecf8' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="ventas" 
                      stroke="#663af3" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorVentas)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
           </div>

           <div className="bg-[rgba(186,214,247,0.03)] rounded-2xl border border-white/10 p-8">
              <h2 className="text-xl font-display font-bold text-ghost-white mb-6">Eficiencia de Inventario</h2>
              <div className="space-y-6">
                 <div>
                    <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-whisper-blue mb-2">
                       <span>Rotación de Stock</span>
                       <span className="text-celestial-light">84%</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                       <div className="h-full bg-celestial-light rounded-full" style={{ width: '84%' }}></div>
                    </div>
                 </div>
                 <div>
                    <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-whisper-blue mb-2">
                       <span>Cumplimiento de Metas</span>
                       <span className="text-neon-violet">62%</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                       <div className="h-full bg-neon-violet rounded-full" style={{ width: '62%' }}></div>
                    </div>
                 </div>
              </div>
           </div>
        </div>

        <div className="mt-8 bg-[rgba(5,6,15,0.7)] rounded-2xl border border-white/10 p-8 overflow-hidden relative group">
           <div className="absolute top-0 right-0 p-8 text-ghost-white/5 group-hover:text-neon-violet/10 transition-colors duration-500">
              <svg className="w-32 h-32" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={0.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
           </div>
           <h2 className="text-2xl font-display font-bold text-ghost-white mb-4">Análisis Predictivo</h2>
           <p className="text-arctic-mist text-sm max-w-xl leading-relaxed mb-6">
              Basado en las tendencias de la última semana, se espera un incremento del 15% en la demanda de periféricos. Se recomienda revisar el stock de teclados y mouses.
           </p>
           <button className="text-xs font-bold uppercase tracking-widest text-celestial-light hover:text-ghost-white transition-colors">
              Descargar Informe Completo (PDF) →
           </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReportsPage;
