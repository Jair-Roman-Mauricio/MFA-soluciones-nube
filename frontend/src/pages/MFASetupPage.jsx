import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuthStore } from '../stores/authStore';
import { authService } from '../services/auth.service';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export default function MFASetupPage() {
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const { user, updateUser } = useAuthStore();

  useEffect(() => {
    if (user?.mfa_habilitado) {
      navigate('/dashboard');
      return;
    }

    const fetchSetup = async () => {
      try {
        const response = await authService.setupMfa();
        setQrCode(response.data.qrCode);
        setSecret(response.data.secret);
      } catch (err) {
        setError('Error al generar código QR');
      }
    };
    fetchSetup();
  }, [user, navigate]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await authService.enableMfa(code);
      updateUser({ mfa_habilitado: true });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Código incorrecto');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12">
      <Card variant="glass">
        <CardHeader>
          <CardTitle>Configurar Seguridad</CardTitle>
          <CardDescription>
            Protege tu cuenta con autenticación de dos factores (2FA).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6 flex flex-col items-center">
            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-3 rounded-md text-sm w-full">
                {error}
              </div>
            )}
            
            <div className="text-center">
              <p className="text-sm mb-4">1. Escanea este código QR con Google Authenticator o Authy.</p>
              {qrCode ? (
                <div className="bg-white p-4 rounded-2xl inline-block shadow-subtle-2">
                  <img src={qrCode} alt="QR Code" className="w-64 h-64" />
                </div>
              ) : (
                <div className="w-64 h-64 bg-white/5 animate-pulse rounded-2xl mx-auto flex items-center justify-center">
                  <span className="text-xs text-whisper-blue">Cargando QR...</span>
                </div>
              )}
            </div>

            <div className="w-full">
              <p className="text-sm mb-2 text-center text-arctic-mist">2. Ingresa el código de 6 dígitos de la app.</p>
              <form onSubmit={handleVerify} className="space-y-4">
                <Input
                  type="text"
                  placeholder="000000"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  maxLength={6}
                  className="text-center text-lg tracking-widest"
                  required
                />
                <Button type="submit" variant="solid" className="w-full" disabled={isLoading || code.length !== 6}>
                  {isLoading ? 'Verificando...' : 'Habilitar 2FA'}
                </Button>
              </form>
            </div>
            
            <Button variant="ghost" className="w-full" onClick={() => navigate('/dashboard')}>
              Configurar más tarde
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
