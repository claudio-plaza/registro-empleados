'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/BaseComponents';
import { ShieldCheck, QrCode, Clock, Users, ArrowRight, Zap, Target, Lock } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Home() {
  const { user, userData, loading, isAdmin, isSecretario, isEmpleado } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user && userData) {
      if (isAdmin || isSecretario) {
        router.push('/admin');
      } else if (isEmpleado) {
        router.push('/dashboard/empleado');
      }
    }
  }, [user, userData, loading, isAdmin, isSecretario, isEmpleado, router]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden bg-background-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-extrabold text-foreground mb-6 tracking-tight">
              Gestión de Personal con <br />
              <span className="text-primary italic">Precisión Biométrica</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              La plataforma definitiva para el control de asistencia en entornos de salud. Seguridad, eficiencia y trazabilidad en un solo lugar.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              {(!user || loading) ? (
                <Link href="/login">
                  <Button size="lg" className="w-full sm:w-auto px-10 rounded-2xl h-14 text-lg">
                    Acceder al Sistema <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              ) : (
                <Link href={isAdmin || isSecretario ? "/admin" : "/dashboard/empleado"}>
                  <Button size="lg" className="w-full sm:w-auto px-10 rounded-2xl h-14 text-lg">
                    Ir a Mi Panel <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              )}
              <Link href="/scanner">
                <Button variant="outline" size="lg" className="w-full sm:w-auto px-10 rounded-2xl h-14 text-lg">
                  Terminal de Escaneo
                </Button>
              </Link>
            </div>
          </div>
        </div>
        
        {/* Background Elements */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[100px]" />
      </section>

      {/* Features Grid */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold mb-4">Funciones Principales</h2>
          <div className="w-20 h-1.5 bg-primary mx-auto rounded-full" />
        </div>

        <div className="grid md:grid-cols-3 gap-12">
          <div className="space-y-4 p-8 rounded-3xl bg-background-soft border border-secondary/30 transition-all hover:shadow-xl hover:-translate-y-2">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <QrCode className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold">Carnet Digital QR</h3>
            <p className="text-muted-foreground">Cada empleado cuenta con un código QR único vinculado a su DNI para una identificación instantánea.</p>
          </div>

          <div className="space-y-4 p-8 rounded-3xl bg-background-soft border border-secondary/30 transition-all hover:shadow-xl hover:-translate-y-2">
            <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center text-accent-foreground">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold">Validación Facial</h3>
            <p className="text-muted-foreground">Biometría facial integrada que asegura que el registro de asistencia sea personal e intransferible.</p>
          </div>

          <div className="space-y-4 p-8 rounded-3xl bg-background-soft border border-secondary/30 transition-all hover:shadow-xl hover:-translate-y-2">
            <div className="w-14 h-14 rounded-2xl bg-secondary/20 flex items-center justify-center text-secondary-foreground">
              <Clock className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold">Gestión de Horas</h3>
            <p className="text-muted-foreground">Cálculo automático de horas mensuales con reportes detallados para secretaría y administración.</p>
          </div>
        </div>
      </section>

      {/* Info Section */}
      <section className="py-24 bg-foreground text-white rounded-[3rem] mx-4 mb-24">
        <div className="max-w-5xl mx-auto px-8 text-center">
            <h2 className="text-4xl font-bold mb-8">Nuestra Tecnología</h2>
            <div className="grid sm:grid-cols-2 gap-12 text-left">
                <div className="flex gap-4">
                    <div className="mt-1 text-primary"><Zap className="w-6 h-6" /></div>
                    <div>
                        <h4 className="text-xl font-semibold mb-2">Procesamiento en el Borde</h4>
                        <p className="text-muted-foreground/80">La biometría se procesa localmente en el dispositivo de escaneo, garantizando velocidad y máxima privacidad de datos.</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <div className="mt-1 text-primary"><Target className="w-6 h-6" /></div>
                    <div>
                        <h4 className="text-xl font-semibold mb-2">Precisión de Grado Médico</h4>
                        <p className="text-muted-foreground/80">Algoritmos optimizados para detectar variaciones mínimas, previniendo errores en el registro de personal de salud.</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <div className="mt-1 text-primary"><Users className="w-6 h-6" /></div>
                    <div>
                        <h4 className="text-xl font-semibold mb-2">Dashboards Inteligentes</h4>
                        <p className="text-muted-foreground/80">Interfaces adaptadas a cada rol para facilitar la administración y el autoconsulto de empleados.</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <div className="mt-1 text-primary"><Lock className="w-6 h-6" /></div>
                    <div>
                        <h4 className="text-xl font-semibold mb-2">Nube Segura</h4>
                        <p className="text-muted-foreground/80">Toda la información reside en servidores cifrados de Firebase, cumpliendo con estándares internacionales de seguridad.</p>
                    </div>
                </div>
            </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-12 border-t border-secondary/30 text-center text-muted-foreground text-sm">
        <p>&copy; 2026 HealthPass. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}
