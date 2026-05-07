import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Table, TableRow, TableCell } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { productsService } from '../services/products.service';

const AuditLogPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const response = await productsService.getAuditLogs();
      setLogs(response.data.data);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActionBadgeVariant = (accion) => {
    switch (accion) {
      case 'CREATE': return 'success';
      case 'UPDATE': return 'warning';
      case 'DELETE': return 'danger';
      case 'LOGIN': return 'default';
      case 'MFA_VERIFY': return 'premium';
      default: return 'default';
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-ghost-white tracking-tight">Registro de Auditoría</h1>
        <p className="text-whisper-blue opacity-70 mt-1">Historial de acciones realizadas en el sistema.</p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-violet"></div>
        </div>
      ) : logs.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-whisper-blue opacity-50">
          <p className="text-lg">No hay registros de auditoría aún.</p>
        </div>
      ) : (
        <Table headers={['Fecha', 'Usuario', 'Acción', 'Recurso', 'ID Recurso', 'Detalles']}>
          {logs.map((log) => (
            <TableRow key={log.id}>
              <TableCell className="text-xs font-mono text-whisper-blue whitespace-nowrap">
                {new Date(log.fecha).toLocaleString('es-PE')}
              </TableCell>
              <TableCell>
                <div>
                  <p className="text-sm font-medium text-ghost-white">{log.usuario?.nombre_completo || '—'}</p>
                  <p className="text-[10px] text-whisper-blue opacity-50">{log.usuario?.email}</p>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant={getActionBadgeVariant(log.accion)}>
                  {log.accion}
                </Badge>
              </TableCell>
              <TableCell className="capitalize">{log.recurso || '—'}</TableCell>
              <TableCell className="font-mono">{log.recurso_id || '—'}</TableCell>
              <TableCell className="max-w-xs">
                {log.detalles ? (
                  <details className="cursor-pointer">
                    <summary className="text-xs text-celestial-light hover:text-ghost-white transition-colors">
                      Ver detalles
                    </summary>
                    <pre className="text-[10px] text-whisper-blue mt-2 bg-white/5 p-2 rounded-lg overflow-x-auto font-mono">
                      {JSON.stringify(log.detalles, null, 2)}
                    </pre>
                  </details>
                ) : (
                  <span className="text-xs text-whisper-blue opacity-40">—</span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </Table>
      )}
    </DashboardLayout>
  );
};

export default AuditLogPage;
