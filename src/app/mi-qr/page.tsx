'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Card, Button } from '@/components/ui/BaseComponents';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Share2, User } from 'lucide-react';

export default function MyQrPage() {
  const { userData, loading } = useAuth();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );

  if (!userData) return (
    <div className="max-w-md mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold mb-4">
          {loading ? 'Cargando...' : 'Perfil no encontrado'}
        </h2>
        <p className="text-muted-foreground mb-8">
          {loading 
            ? 'Buscando tus datos en el sistema...' 
            : 'Tu cuenta de correo no parece estar vinculada a un registro de empleado. Contacta al administrador para que te dé de alta con tu DNI.'}
        </p>
    </div>
  );

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-foreground">Mi Carnet Digital</h1>
        <p className="text-muted-foreground">Utiliza este código para registrar tu asistencia.</p>
      </div>

      <Card title={userData.name} description={`DNI: ${userData.dni}`} className="overflow-hidden">
        <div className="flex flex-col items-center">
          {/* Avatar & Info */}
          <div className="mb-8 relative">
            <div className="w-32 h-32 rounded-full border-4 border-secondary/50 overflow-hidden bg-background-soft shadow-inner">
                {userData.photoUrl ? (
                    <img src={userData.photoUrl} alt="Foto de perfil" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <User className="w-16 h-16 text-muted-foreground" />
                    </div>
                )}
            </div>
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary text-white text-xs font-bold rounded-full shadow-lg uppercase tracking-wider">
                {userData.role}
            </div>
          </div>

          {/* QR Code */}
          <div className="p-8 bg-white rounded-3xl border-2 border-primary/20 shadow-xl mb-8">
            <QRCodeSVG 
                value={userData.dni} 
                size={200}
                level="H"
                includeMargin={false}
                imageSettings={{
                    src: "/favicon.ico", // Opcional: logo en el centro
                    x: undefined,
                    y: undefined,
                    height: 24,
                    width: 24,
                    excavate: true,
                }}
            />
          </div>

          <div className="w-full flex gap-4">
            <Button variant="outline" className="flex-1 px-0" icon={Download}>Exportar</Button>
            <Button variant="secondary" className="flex-1 px-0" icon={Share2}>Compartir</Button>
          </div>
        </div>
      </Card>
      
      <div className="mt-8 p-6 bg-accent/20 rounded-2xl border border-accent/30 text-center">
        <p className="text-xs text-accent-foreground font-medium uppercase tracking-widest mb-2">Instrucciones</p>
        <p className="text-sm text-accent-foreground/80 lowercase italic">Asegúrate de mostrar el código con el brillo al máximo frente a la cámara de la terminal.</p>
      </div>
    </div>
  );
}
