'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase/config';
import { collection, query, where, orderBy, getDocs, limit } from 'firebase/firestore';
import { Card } from '@/components/ui/BaseComponents';
import { AttendanceRecord } from '@/types';
import { Calendar, Clock, ArrowRightLeft, FileSearch } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';

export default function MyHoursPage() {
  const { userData, loading: authLoading } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userData) return;

    const fetchRecords = async () => {
      try {
        const q = query(
          collection(db, 'attendance'),
          where('employeeDni', '==', userData.dni),
          orderBy('timestamp', 'desc'),
          limit(50)
        );
        
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as AttendanceRecord[];
        
        setRecords(data);
      } catch (err) {
        console.error("Error fetching attendance records:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecords();
  }, [userData]);

  if (authLoading || loading) return (
    <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold">Mis Horas Registradas</h1>
          <p className="text-muted-foreground">Historial de ingresos y egresos del mes actual.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl border border-secondary shadow-sm text-sm">
            Mes de <span className="font-bold text-primary capitalize">{format(new Date(), 'MMMM yyyy', { locale: es })}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card title="Total Horas" className="md:col-span-1 shadow-md border-primary/20">
            <p className="text-3xl font-extrabold text-primary">164h</p>
            <p className="text-xs text-muted-foreground">Acumulado mensual</p>
        </Card>
      </div>

      <Card title="Registro Cronológico" icon={Calendar}>
        {records.length === 0 ? (
            <div className="py-20 text-center text-muted-foreground space-y-4">
                <FileSearch className="w-12 h-12 mx-auto opacity-20" />
                <p>No se encontraron registros de asistencia para este período.</p>
            </div>
        ) : (
            <div className="space-y-4">
                {records.map((record) => (
                    <div key={record.id} className="flex items-center justify-between p-4 rounded-2xl bg-background-soft border border-secondary/30 hover:shadow-sm transition-shadow">
                        <div className="flex items-center gap-4">
                            <div className={cn(
                                "p-3 rounded-xl",
                                record.type === 'in' ? "bg-green-50 text-green-600" : "bg-orange-50 text-orange-600"
                            )}>
                                <ArrowRightLeft className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="font-semibold text-foreground">
                                    {record.type === 'in' ? 'Ingreso Registrado' : 'Egreso Registrado'}
                                </p>
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> {format(record.timestamp.toDate(), 'HH:mm:ss')}
                                </p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-medium">{format(record.timestamp.toDate(), 'EEEE, d MMM', { locale: es })}</p>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-tight">{record.location || 'Terminal Central'}</p>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </Card>
    </div>
  );
}
