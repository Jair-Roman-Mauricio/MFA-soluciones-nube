import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuthStore } from '../stores/authStore';
import { authService } from '../services/auth.service';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const setMfaRequired = useAuthStore((state) => state.setMfaRequired);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await authService.login(email, password);
      
      if (response.data.mfa_required) {
        setMfaRequired(response.data.temp_token);
        navigate('/mfa/verify');
      } else {
        setAuth(response.data.user, response.data.token);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#05060f] p-4 font-body">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle,_rgba(102,58,243,0.15)_0%,_transparent_70%)] pointer-events-none"></div>
      
      <div className="w-full max-w-md z-10 animate-fade-in-up">
        <div className="flex flex-col items-center mb-8">
           <div className="w-12 h-12 bg-[#663af3] rounded-xl flex items-center justify-center text-white shadow-[0_0_20px_rgba(102,58,243,0.4)] mb-4">
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
           </div>
           <h1 className="text-3xl font-display font-bold text-[#f8fafc] tracking-tight">TechStore</h1>
           <p className="text-[#9da7ba] text-sm uppercase tracking-[0.3em] font-black mt-1">Command Center</p>
        </div>

        <Card variant="login">
          <CardHeader>
            <CardTitle className="text-2xl">Bienvenido</CardTitle>
            <CardDescription>
              Ingresa tus credenciales para acceder al panel de control.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm animate-shake text-center">
                  {error}
                </div>
              )}
              
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[#9da7ba] uppercase tracking-[0.2em] ml-1">Identidad Digital</label>
                <Input
                  type="email"
                  placeholder="admin@techstore.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-[10px] font-black text-[#9da7ba] uppercase tracking-[0.2em]">Clave de Acceso</label>
                  <a href="#" className="text-[10px] font-black text-[#663af3] uppercase tracking-[0.2em] hover:text-[#b6d9fc] transition-colors">¿Olvido?</a>
                </div>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" variant="cta" className="w-full py-4" disabled={isLoading}>
                {isLoading ? 'Autenticando...' : 'Iniciar Sesión'}
              </Button>
            </form>

            <div className="mt-8 pt-8 border-t border-white/5">
               <p className="text-sm text-[#d1e4fa]/60 text-center">
                 ¿No tienes cuenta? <Link to="/register" className="font-bold text-[#663af3] hover:text-[#b6d9fc] transition-colors">Regístrate</Link>
               </p>
            </div>
          </CardContent>
        </Card>

        {/* Test Credentials Helper */}
        <div className="mt-8 bg-[rgba(186,215,247,0.03)] border border-[rgba(186,215,247,0.08)] rounded-2xl p-6 backdrop-blur-sm">
          <h3 className="text-[9px] font-black uppercase tracking-[0.3em] text-[#663af3] mb-5 text-center">Protocolo de Pruebas (Pass: TechStore123!)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              { role: 'Admin', email: 'admin@techstore.com' },
              { role: 'Gerente', email: 'gerente_lima@techstore.com' }
            ].map((cred) => (
              <button 
                key={cred.email}
                onClick={() => { setEmail(cred.email); setPassword('TechStore123!'); }}
                className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-[#663af3]/30 hover:bg-white/10 transition-all group"
              >
                <div className="text-left">
                  <span className="block text-[9px] font-black text-[#9da7ba] uppercase tracking-widest">{cred.role}</span>
                  <span className="text-[10px] font-mono text-[#d8ecf8] opacity-50 truncate max-w-[120px]">{cred.email}</span>
                </div>
                <div className="w-5 h-5 rounded-full bg-[#663af3]/10 flex items-center justify-center group-hover:bg-[#663af3]/30 transition-all">
                  <svg className="w-3 h-3 text-[#663af3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
