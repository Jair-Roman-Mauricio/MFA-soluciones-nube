import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { authService } from '../services/auth.service';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    nombre_completo: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      return setError('Las contraseñas no coinciden');
    }

    setIsLoading(true);

    try {
      await authService.register({
        nombre_completo: formData.nombre_completo,
        email: formData.email,
        password: formData.password,
      });
      
      // Redirect to login after successful registration
      navigate('/login?registered=true');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrar usuario');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-midnight-abyss p-4">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-twilight-gradient-overlay opacity-10 blur-[100px] rounded-full pointer-events-none"></div>
      
      <div className="w-full max-w-md z-10 animate-fade-in-up">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-2">TechStore</h1>
          <p className="text-arctic-mist">Solicitud de Acceso</p>
        </div>

        <Card variant="login" className="border-t border-ghost-white/10">
          <CardHeader>
            <CardTitle>Registrarse</CardTitle>
            <CardDescription>Crea una cuenta para acceder al sistema.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-200 p-3 rounded-md text-sm">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <label className="text-sm font-medium text-arctic-mist" htmlFor="nombre_completo">Nombre Completo</label>
                <Input
                  id="nombre_completo"
                  placeholder="Tu nombre"
                  value={formData.nombre_completo}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-arctic-mist" htmlFor="email">Email</label>
                <Input
                  id="email"
                  type="email"
                  placeholder="ejemplo@techstore.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-arctic-mist" htmlFor="password">Contraseña</label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <p className="text-xs text-interstellar-gray">Mínimo 8 caracteres, mayúscula, número, carácter especial.</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-arctic-mist" htmlFor="confirmPassword">Confirmar Contraseña</label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
              <Button type="submit" variant="solid" className="w-full mt-6" disabled={isLoading}>
                {isLoading ? 'Procesando...' : 'Registrarse'}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="justify-center border-t border-white/5 mt-4 pt-4">
            <p className="text-sm text-whisper-blue">
              ¿Ya tienes cuenta? <Link to="/login" className="text-celestial-light hover:underline">Iniciar sesión</Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
