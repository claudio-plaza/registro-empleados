'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Card, Button } from '@/components/ui/BaseComponents';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Share2, User, Clock, Calendar, FileText, ShieldCheck, Lock, FileDown } from 'lucide-react';
import jsPDF from 'jspdf';

export default function EmployeeDashboard() {
  const { userData, loading } = useAuth();

  const handleDownloadQR = () => {
    const svg = document.querySelector('.qr-container svg') as SVGGraphicsElement;
    if (!svg) return;
    
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `QR_HealthPass_${userData?.dni}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  const handleDownloadPDF = async () => {
    if (!userData) return;
    
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [85, 120] // Tamaño credencial
    });

    // Fondo y diseño
    doc.setFillColor(59, 130, 246); // Color primario
    doc.rect(0, 0, 85, 30, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text('HealthPass', 42.5, 15, { align: 'center' });
    doc.setFontSize(8);
    doc.text('CREDENCIAL DIGITAL', 42.5, 22, { align: 'center' });

    // Foto (si existe)
    if (userData.photoUrl) {
        try {
            // Un pequeño truco para cargar la imagen en Base64
            const img = new Image();
            img.crossOrigin = "Anonymous";
            img.src = userData.photoUrl;
            await new Promise((resolve) => {
                img.onload = resolve;
                img.onerror = resolve;
            });
            doc.addImage(img, 'JPEG', 30, 35, 25, 25);
        } catch (e) {
            doc.rect(30, 35, 25, 25);
            doc.text('SIN FOTO', 42.5, 47.5, { align: 'center' });
        }
    }

    // Datos
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(12);
    doc.text(userData.name, 42.5, 70, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`DNI: ${userData.dni}`, 42.5, 78, { align: 'center' });

    // QR
    const svg = document.querySelector('.qr-container svg') as SVGGraphicsElement;
    if (svg) {
        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement('canvas');
        const img = new Image();
        img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
        await new Promise((resolve) => img.onload = resolve);
        canvas.width = img.width;
        canvas.height = img.height;
        canvas.getContext('2d')?.drawImage(img, 0, 0);
        doc.addImage(canvas.toDataURL('image/png'), 'PNG', 27.5, 85, 30, 30);
    }

    doc.setFontSize(6);
    doc.setTextColor(100, 116, 139);
    doc.text('Este documento es personal e intransferible.', 42.5, 118, { align: 'center' });

    doc.save(`Credencial_${userData.dni}.pdf`);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );

  if (!userData) return (
    <div className="max-w-md mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold mb-4">Perfil no encontrado</h2>
        <p className="text-muted-foreground mb-8">No pudimos encontrar tus datos. Por favor, contacta con secretaría.</p>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid md:grid-cols-3 gap-8">
        
        {/* Profile Info - Left Side */}
        <div className="md:col-span-1 space-y-6">
          <Card title="Perfil de Usuario" children={
            <div className="text-center">
                <div className="relative inline-block mb-6">
                    <div className="w-40 h-40 rounded-[2rem] overflow-hidden bg-background-soft border-4 border-white shadow-xl">
                        {userData.photoUrl ? (
                            <img src={userData.photoUrl} alt="Perfil" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-secondary">
                                <User className="w-20 h-20 text-secondary-foreground/30" />
                            </div>
                        )}
                    </div>
                    <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg">
                        <ShieldCheck className="w-6 h-6" />
                    </div>
                </div>
                
                <h2 className="text-2xl font-bold text-foreground">{userData.name}</h2>
                <p className="text-primary font-medium uppercase tracking-wider text-xs mb-4">Empleado Registrado</p>
                
                <div className="space-y-3 pt-6 border-t border-secondary/30 text-left">
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">DNI:</span>
                        <span className="font-semibold">{userData.dni}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Email:</span>
                        <span className="font-semibold">{userData.email}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Estado:</span>
                        <span className="text-green-600 font-bold uppercase text-[10px] bg-green-50 px-2 py-0.5 rounded-full">Activo</span>
                    </div>
                </div>
            </div>
          } />
          
          <div className="bg-secondary/20 p-6 rounded-3xl border border-secondary/30">
            <h3 className="font-bold flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-primary" /> Mi Asistencia
            </h3>
            <div className="space-y-4">
                <Button variant="outline" className="w-full justify-start rounded-xl" size="md" icon={Calendar}>
                    Historial Mensual
                </Button>
                <Button variant="outline" className="w-full justify-start rounded-xl" size="md" icon={FileText}>
                    Descargar Reporte
                </Button>
            </div>
          </div>
        </div>

        {/* QR Section - Main Area */}
        <div className="md:col-span-2 space-y-8">
          <Card title="Mi Carnet Digital QR" description="Presenta este código frente a la terminal de escaneo.">
            <div className="flex flex-col items-center justify-center p-8 text-center h-full">
                <div className="qr-container p-10 bg-white border-4 border-background-soft rounded-[3rem] shadow-2xl mb-10 transition-transform hover:scale-105">
                    <QRCodeSVG 
                        value={userData.dni} 
                        size={300}
                        level="H"
                        includeMargin={false}
                        imageSettings={{
                            src: "/favicon.ico",
                            x: undefined,
                            y: undefined,
                            height: 40,
                            width: 40,
                            excavate: true,
                        }}
                    />
                </div>
                
                <div className="flex flex-wrap justify-center gap-4 w-full max-w-md">
                    <Button onClick={handleDownloadQR} className="flex-1 rounded-2xl h-14" icon={Download}>
                        Descargar Formato Imagen
                    </Button>
                    <Button variant="outline" onClick={handleDownloadPDF} className="flex-1 rounded-2xl h-14" icon={FileDown}>
                        Descargar Formato PDF
                    </Button>
                </div>
                
                <div className="mt-12 text-sm text-muted-foreground flex items-center gap-2">
                    <Lock className="w-4 h-4" /> Código cifrado y personal. No compartir con terceros.
                </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
