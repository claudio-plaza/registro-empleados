'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Card, Button } from '@/components/ui/BaseComponents';
import { useFaceApi } from '@/hooks/useFaceApi';
import { db } from '@/lib/firebase/config';
import { doc, getDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { AlertCircle, CheckCircle2, QrCode, Scan, Loader2, Camera } from 'lucide-react';
import { Employee } from '@/types';

export default function ScannerPage() {
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [status, setStatus] = useState<'idle' | 'scanning_qr' | 'verifying_face' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const { loadModels, modelsLoaded, getFaceDescriptor, compareFaces } = useFaceApi();
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<any>(null);

  useEffect(() => {
    loadModels();
  }, [loadModels]);

  useEffect(() => {
    if (status !== 'scanning_qr') return;

    const initScanner = async () => {
      // Pequeña espera para asegurar que el DOM se ha renderizado
      // Aunque con useEffect y la dependencia de status debería bastar
      const scanner = new Html5QrcodeScanner("reader", { 
          fps: 10, 
          qrbox: { width: 250, height: 250 },
          rememberLastUsedCamera: true
      }, false);

      scanner.render(onScanSuccess, onScanError);
      scannerRef.current = scanner;
    };

    // Usamos un timeout mínimo o requestAnimationFrame para garantizar que el div#reader está montado
    const timeoutId = setTimeout(initScanner, 100);

    return () => {
      clearTimeout(timeoutId);
      if (scannerRef.current) {
        try {
          scannerRef.current.clear();
        } catch (e) {
          console.warn("Error al cerrar el scanner:", e);
        }
        scannerRef.current = null;
      }
    };
  }, [status]);

  const startQrScanner = () => {
    setStatus('scanning_qr');
    setMessage('Escanea el código QR del empleado');
  };

  const onScanSuccess = async (decodedText: string) => {
    // El cleanup del scanner se maneja en el useEffect al cambiar el status
    setScanResult(decodedText);
    await verifyEmployee(decodedText);
  };

  const onScanError = (err: any) => {
    // console.warn(err);
  };

  const statusRef = useRef(status);
  useEffect(() => { statusRef.current = status; }, [status]);

  const verifyEmployee = async (dni: string) => {
    setStatus('verifying_face');
    setMessage('QR Válido. Iniciando verificación facial...');

    try {
      const empDoc = await getDoc(doc(db, 'employees', dni));
      if (!empDoc.exists()) {
        throw new Error('Empleado no encontrado');
      }
      
      const empData = empDoc.data() as Employee;
      setEmployee(empData);

      if (!empData.faceDescriptor) {
        setMessage("Biometría no registrada. Acceso por QR otorgado.");
        await recordAttendance(dni, empData.name);
        return;
      }

      // Iniciar cámara para biometría
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        const savedDescriptor = new Float32Array(empData.faceDescriptor);
        let attempts = 0;
        const maxAttempts = 50; 

        const detectionLoop = async () => {
          if (statusRef.current === 'success' || statusRef.current === 'error' || attempts > maxAttempts) {
              if (attempts > maxAttempts) {
                  setStatus('error');
                  setMessage('No se pudo verificar tu identidad. Intenta de nuevo.');
                  stream.getTracks().forEach(track => track.stop());
              }
              return;
          }

          attempts++;
          const currentDescriptor = await getFaceDescriptor(videoRef.current!);
          
          if (currentDescriptor) {
            const isMatch = compareFaces(savedDescriptor, currentDescriptor);
            if (isMatch) {
              stream.getTracks().forEach(track => track.stop());
              await recordAttendance(dni, empData.name);
              return;
            } else {
              setMessage(`Verificando identidad... (${Math.round((attempts/maxAttempts)*100)}%)`);
            }
          } else {
            setMessage('Ajusta tu posición frente a la cámara...');
          }

          requestAnimationFrame(detectionLoop);
        };

        setTimeout(detectionLoop, 1000);
      }
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Error de verificación');
    }
  };

  const recordAttendance = async (dni: string, name: string) => {
    try {
      // Determinar si es entrada o salida (lógica simple por ahora)
      await addDoc(collection(db, 'attendance'), {
        employeeDni: dni,
        employeeName: name,
        timestamp: serverTimestamp(),
        type: 'in', // Debería ser dinámico basado en el último registro
        location: 'Sede Central'
      });

      setStatus('success');
      setMessage(`¡Registro exitoso para ${name}!`);
      
      // Reset después de 3 segundos
      setTimeout(() => {
        setStatus('idle');
        setEmployee(null);
        setScanResult(null);
        if (videoRef.current?.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
      }, 3000);
    } catch (err) {
      setStatus('error');
      setMessage('Error al registrar en la base de datos');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-foreground mb-2">Terminal de Asistencia</h1>
        <p className="text-muted-foreground italic">Procesamiento Biométrico de Alta Precisión</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-start">
        {/* Visual Feedback Area */}
        <div className="space-y-6">
          <Card title="Estado del Sistema" icon={Scan} className="h-full">
            <div className="flex flex-col items-center justify-center min-h-[300px] text-center">
              {status === 'idle' && (
                <div className="space-y-4">
                  <div className="w-20 h-20 rounded-full bg-accent/20 flex items-center justify-center mx-auto">
                    <QrCode className="w-10 h-10 text-accent-foreground" />
                  </div>
                  <p>Sistema listo para el siguiente empleado.</p>
                  <Button onClick={startQrScanner} size="lg">Iniciar Escaneo</Button>
                </div>
              )}

              {status === 'scanning_qr' && (
                <div id="reader" className="w-full max-w-sm rounded-2xl overflow-hidden border-2 border-primary"></div>
              )}

              {status === 'verifying_face' && (
                <div className="space-y-4 w-full">
                  <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border-4 border-accent animate-pulse">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-48 h-48 border-2 border-white/50 rounded-full" />
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-accent-foreground font-medium">
                    <Loader2 className="w-5 h-5 animate-spin" /> {message}
                  </div>
                </div>
              )}

              {status === 'success' && (
                <div className="space-y-4 animate-in fade-in zoom-in duration-300">
                  <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-16 h-16 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold text-primary">{message}</h3>
                </div>
              )}

              {status === 'error' && (
                <div className="space-y-4">
                  <AlertCircle className="w-20 h-20 text-red-500 mx-auto" />
                  <h3 className="text-xl font-bold text-red-600">{message}</h3>
                  <Button variant="outline" onClick={() => setStatus('idle')}>Reintentar</Button>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Employee Info Area */}
        <div className="space-y-6">
          <Card title="Información del Empleado" icon={Camera}>
             {employee ? (
                <div className="space-y-6 animate-in slide-in-from-right duration-300">
                    <div className="flex items-center gap-4">
                        <div className="w-24 h-24 rounded-2xl bg-secondary overflow-hidden border-2 border-secondary/50">
                            {employee.photoUrl ? (
                                <img src={employee.photoUrl} alt="Empleado" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-secondary-foreground font-bold text-xl">
                                    {employee.name[0]}
                                </div>
                            )}
                        </div>
                        <div>
                            <h4 className="text-xl font-bold">{employee.name}</h4>
                            <p className="text-sm text-muted-foreground">DNI: {employee.dni}</p>
                            <p className="text-sm font-medium text-primary capitalize">{employee.role}</p>
                        </div>
                    </div>
                    
                    <div className="p-4 bg-background-soft rounded-xl border border-secondary/30 space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Último Ingreso:</span>
                            <span className="font-medium">Hoy, 08:30 AM</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Estado de Revista:</span>
                            <span className="text-green-600 font-bold">ACTIVO</span>
                        </div>
                    </div>
                </div>
             ) : (
                <div className="flex flex-col items-center justify-center min-h-[200px] text-muted-foreground italic text-center">
                    <p>Esperando validación de QR para mostrar datos del empleado.</p>
                </div>
             )}
          </Card>
        </div>
      </div>
    </div>
  );
}
