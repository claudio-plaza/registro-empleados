'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { db, storage } from '@/lib/firebase/config';
import { doc, setDoc } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { Button, Card } from '@/components/ui/BaseComponents';
import { User, Camera, Save, ArrowLeft, Loader2, CheckCircle, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useFaceApi } from '@/hooks/useFaceApi';

export default function NewEmployeePage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const router = useRouter();
  const { loadModels, getFaceDescriptor } = useFaceApi();

  useEffect(() => {
    loadModels();
  }, [loadModels]);

  // Form states
  const [formData, setFormData] = useState({
    dni: '',
    name: '',
    email: '',
    phone: '',
    address: '',
    role: 'empleado'
  });

  const startCamera = async () => {
    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error al acceder a la cámara:", err);
      setError("No se pudo acceder a la cámara.");
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (video) {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setPhoto(dataUrl);
      
      // Stop camera
      const stream = video.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      setIsCameraOpen(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photo) {
      setError("Es obligatorio capturar una foto del rostro para la biometría.");
      return;
    }
    
    setLoading(true);
    setError(null);

    try {
      // 1. Obtener Descriptor Facial (Biometría)
      const img = new Image();
      img.src = photo;
      await new Promise((resolve) => { img.onload = resolve; });
      
      const descriptor = await getFaceDescriptor(img);
      if (!descriptor) {
        throw new Error("No se detectó un rostro claro en la foto. Por favor, intenta de nuevo con mejor iluminación.");
      }

      // 2. Subir Foto a Storage
      let photoUrl = '';
      try {
        const storageRef = ref(storage, `employee_photos/${formData.dni}.jpg`);
        await uploadString(storageRef, photo, 'data_url');
        photoUrl = await getDownloadURL(storageRef);
      } catch (storageErr: any) {
        console.error("Error en Storage:", storageErr);
        throw new Error("Error al subir la foto. Revisa tus permisos de Storage.");
      }

      // 3. Guardar en Firestore con el descriptor facial
      await setDoc(doc(db, 'employees', formData.dni), {
        ...formData,
        photoUrl,
        faceDescriptor: Array.from(descriptor), // Convertir Float32Array a Array normal para Firestore
        status: 'active',
        createdAt: new Date(),
      });

      setSuccess(true);
      setTimeout(() => router.push('/admin'), 2000);
    } catch (err: any) {
      console.error("Error al guardar empleado:", err);
      setError(err.message || "Error inesperado al guardar los datos.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-soft">
        <div className="text-center p-8 bg-white rounded-3xl shadow-xl border border-secondary/50">
          <CheckCircle className="w-20 h-20 text-primary mx-auto mb-4 animate-bounce" />
          <h2 className="text-2xl font-bold mb-2">¡Empleado Registrado!</h2>
          <p className="text-muted-foreground">Redirigiendo al panel administrativo...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link href="/admin" className="text-sm text-primary flex items-center gap-1 hover:underline mb-4">
          <ArrowLeft className="w-4 h-4" /> Volver al Panel
        </Link>
        <h1 className="text-3xl font-bold">Registrar Nuevo Empleado</h1>
        <p className="text-muted-foreground">Completa los datos para habilitar el acceso.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
            <ShieldAlert className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid md:grid-cols-3 gap-8">
        {/* Photo Upload Section */}
        <div className="md:col-span-1">
          <Card title="Foto de Perfil">
            <div className="aspect-square rounded-2xl bg-secondary/30 border-2 border-dashed border-secondary flex flex-col items-center justify-center overflow-hidden relative group">
              {photo ? (
                <img src={photo} alt="Vista previa" className="w-full h-full object-cover" />
              ) : isCameraOpen ? (
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              ) : (
                <div className="text-center p-4">
                  <User className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">Captura una foto clara del rostro</p>
                </div>
              )}
              
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                {isCameraOpen ? (
                  <Button type="button" size="sm" onClick={capturePhoto} icon={Camera}>Capturar</Button>
                ) : (
                  <Button type="button" size="sm" onClick={startCamera} icon={Camera}>{photo ? 'Cambiar Foto' : 'Abrir Cámara'}</Button>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Data Fields Section */}
        <div className="md:col-span-2 space-y-6">
          <Card title="Datos Personales">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase">DNI (Identificador)</label>
                <input 
                  type="text" required
                  className="w-full px-4 py-2 rounded-xl border border-secondary/50 focus:ring-2 focus:ring-primary/20 outline-none"
                  value={formData.dni}
                  onChange={(e) => setFormData({...formData, dni: e.target.value})}
                  placeholder="Sin puntos ni espacios"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase">Nombre Completo</label>
                <input 
                  type="text" required
                  className="w-full px-4 py-2 rounded-xl border border-secondary/50 focus:ring-2 focus:ring-primary/20 outline-none"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase">Correo Electrónico</label>
                <input 
                  type="email" required
                  className="w-full px-4 py-2 rounded-xl border border-secondary/50 focus:ring-2 focus:ring-primary/20 outline-none"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase">Teléfono</label>
                <input 
                  type="text"
                  className="w-full px-4 py-2 rounded-xl border border-secondary/50 focus:ring-2 focus:ring-primary/20 outline-none"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase">Dirección</label>
                <input 
                  type="text"
                  className="w-full px-4 py-2 rounded-xl border border-secondary/50 focus:ring-2 focus:ring-primary/20 outline-none"
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase">Rol del Usuario</label>
                <select 
                  className="w-full px-4 py-2 rounded-xl border border-secondary/50 focus:ring-2 focus:ring-primary/20 outline-none bg-white"
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                >
                  <option value="empleado">Empleado (Solo ver asistencia)</option>
                  <option value="secretario">Secretario (Gestión de personal)</option>
                  <option value="admin">Administrador (Control total)</option>
                </select>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-secondary/20 flex justify-end">
              <Button type="submit" disabled={loading} size="lg" icon={Save}>
                {loading ? <Loader2 className="animate-spin" /> : 'Guardar Empleado'}
              </Button>
            </div>
          </Card>
        </div>
      </form>
    </div>
  );
}
