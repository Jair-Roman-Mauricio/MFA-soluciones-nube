import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuthStore } from '../stores/authStore';
import { authService } from '../services/auth.service';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export default function MFAVerifyPage() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const { mfaTempToken, setAuth, logout, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!mfaTempToken && !isAuthenticated) {
      navigate('/login');
    }
  }, [mfaTempToken, isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await authService.verifyMfa(mfaTempToken, code);
      setAuth(response.data.user, response.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Código incorrecto');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    logout();
    navigate('/login');
  };

  if (!mfaTempToken) return null;

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-midnight-abyss p-4">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-twilight-gradient-overlay opacity-10 blur-[100px] rounded-full pointer-events-none"></div>
      
      <div className="w-full max-w-sm z-10 animate-fade-in-up">
        <Card variant="login">
          <CardHeader>
            <CardTitle className="text-center">Verificación de 2 Pasos</CardTitle>
            <CardDescription className="text-center">
              Abre tu app de autenticación e ingresa el código.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-3 rounded-md text-sm text-center">
                  {error}
                </div>
              )}
              
              <div className="space-y-2">
                <Input
                  autoFocus
                  type="text"
                  placeholder="000000"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="text-center text-2xl tracking-[0.5em] h-14"
                  required
                />
              </div>
              
              <Button type="submit" variant="solid" className="w-full mt-4" disabled={isLoading || code.length !== 6}>
                {isLoading ? 'Verificando...' : 'Continuar'}
              </Button>
              
              <Button type="button" variant="ghost" className="w-full" onClick={handleCancel}>
                Volver al login
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
