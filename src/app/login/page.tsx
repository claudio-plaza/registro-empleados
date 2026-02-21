'use client';

import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { Button, Card } from '@/components/ui/BaseComponents';
import { ShieldCheck, Mail, Lock, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/');
    } catch (err: any) {
      setError('Credenciales inválidas. Por favor intente de nuevo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email) {
      setError('Por favor ingresa tu correo para solicitar el acceso.');
      return;
    }
    setLoading(true);
    try {
      const { sendPasswordResetEmail } = await import('firebase/auth');
      await sendPasswordResetEmail(auth, email);
      setResetEmailSent(true);
      setError('');
    } catch (err: any) {
      setError('Error al enviar el correo. Verifica que el email sea correcto.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4 bg-background-soft">
      <Card 
        title="Acceso al Sistema" 
        description="Ingresa tus credenciales para continuar"
        className="max-w-md w-full"
        icon={ShieldCheck}
      >
        {resetEmailSent ? (
            <div className="text-center py-8 space-y-4 animate-in fade-in zoom-in">
                <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-100">
                    <Mail className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-foreground">¡Correo Enviado!</h3>
                <p className="text-sm text-muted-foreground">Revisa tu bandeja de entrada para configurar tu contraseña de acceso.</p>
                <Button variant="outline" className="w-full" onClick={() => setResetEmailSent(false)}>
                    Volver al Login
                </Button>
            </div>
        ) : (
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Mail className="w-4 h-4" /> Correo Electrónico
                </label>
                <input
                  type="email"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-secondary/50 focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ejemplo@salud.com"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Lock className="w-4 h-4" /> Contraseña
                    </label>
                    <button 
                        type="button" 
                        onClick={handleResetPassword}
                        className="text-[10px] text-primary font-bold hover:underline"
                    >
                        Primer acceso / Olvidé contraseña
                    </button>
                </div>
                <input
                  type="password"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-secondary/50 focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm flex gap-2 items-center border border-red-100">
                  <AlertCircle className="w-4 h-4" /> {error}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading} size="lg">
                {loading ? 'Iniciando...' : 'Entrar'}
              </Button>
            </form>
        )}

        <div className="mt-8 text-center">
            <p className="text-xs text-muted-foreground">
                Si olvidaste tu acceso o es tu primera vez, ingresa tu email y haz clic en "Primer Acceso".
            </p>
        </div>
      </Card>
    </div>
  );
}
