'use client';

import { useState, useEffect } from 'react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  isToday
} from 'date-fns';
import { es } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Clock, MapPin, Loader2 } from 'lucide-react';
import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { AttendanceRecord } from '@/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/BaseComponents';

interface AttendanceCalendarProps {
  employeeDni: string;
  employeeName: string;
  onClose: () => void;
}

export default function AttendanceCalendar({ employeeDni, employeeName, onClose }: AttendanceCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMonthRecords = async () => {
      setLoading(true);
      try {
        const start = startOfMonth(currentMonth);
        const end = endOfMonth(currentMonth);
        
        const q = query(
          collection(db, 'attendance'),
          where('employeeDni', '==', employeeDni),
          where('timestamp', '>=', Timestamp.fromDate(start)),
          where('timestamp', '<=', Timestamp.fromDate(end))
        );
        
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as AttendanceRecord[];
        
        setRecords(data);
      } catch (err) {
        console.error("Error fetching calendar records:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMonthRecords();
  }, [employeeDni, currentMonth]);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  const getDayRecords = (day: Date) => {
    return records.filter(r => isSameDay(r.timestamp.toDate(), day))
      .sort((a, b) => a.timestamp.toMillis() - b.timestamp.toMillis());
  };

  const calculateDailyHours = (day: Date) => {
    const dayRecords = getDayRecords(day);
    let totalMs = 0;
    
    for (let i = 0; i < dayRecords.length; i++) {
        const record = dayRecords[i];
        if (record.type === 'in' && dayRecords[i+1]?.type === 'out') {
            totalMs += dayRecords[i+1].timestamp.toMillis() - record.timestamp.toMillis();
            i++; // Saltar el 'out'
        }
    }
    
    return (totalMs / (1000 * 60 * 60)).toFixed(1);
  };

  const totalMonthlyHours = () => {
    let totalMs = 0;
    // Agrupamos por día para asegurar emparejamiento correcto dentro de cada día
    const days = Array.from(new Set(records.map(r => format(r.timestamp.toDate(), 'yyyy-MM-dd'))));
    
    days.forEach(dayStr => {
        const dayRecords = records.filter(r => format(r.timestamp.toDate(), 'yyyy-MM-dd') === dayStr)
            .sort((a,b) => a.timestamp.toMillis() - b.timestamp.toMillis());
        
        for (let i = 0; i < dayRecords.length; i++) {
            if (dayRecords[i].type === 'in' && dayRecords[i+1]?.type === 'out') {
                totalMs += dayRecords[i+1].timestamp.toMillis() - dayRecords[i].timestamp.toMillis();
                i++;
            }
        }
    });

    return (totalMs / (1000 * 60 * 60)).toFixed(1);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-foreground/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-5xl rounded-[3rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        
        {/* Header */}
        <div className="p-8 border-b border-secondary/20 flex flex-col md:flex-row justify-between items-center gap-4 bg-background-soft">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Asistencia: {employeeName}</h2>
            <p className="text-muted-foreground flex items-center gap-2">
                <Clock className="w-4 h-4" /> Horas trabajadas en el mes
            </p>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-center bg-white px-6 py-3 rounded-2xl border border-secondary shadow-sm">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Total Mensual</p>
                <p className="text-2xl font-black text-primary">{totalMonthlyHours()}h</p>
            </div>
            <button 
                onClick={onClose}
                className="w-12 h-12 rounded-full border border-secondary hover:bg-secondary/50 flex items-center justify-center transition-colors"
            >
                ✕
            </button>
          </div>
        </div>

        {/* Calendar Nav */}
        <div className="p-4 border-b border-secondary/10 flex justify-between items-center">
            <Button variant="ghost" icon={ChevronLeft} onClick={prevMonth} className="rounded-xl">Anterior</Button>
            <h3 className="text-lg font-bold capitalize">
                {format(currentMonth, 'MMMM yyyy', { locale: es })}
            </h3>
            <Button variant="ghost" onClick={nextMonth} className="px-6 rounded-xl">
                Próximo <ChevronRight className="ml-2 w-4 h-4" />
            </Button>
        </div>

        {/* Grid Header */}
        <div className="bg-background-soft grid grid-cols-7 border-b border-secondary/10">
            {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(d => (
                <div key={d} className="py-3 text-center text-xs font-bold text-muted-foreground uppercase">{d}</div>
            ))}
        </div>

        {/* Grid Body */}
        <div className="grid grid-cols-7 relative auto-rows-fr min-h-[500px]">
            {loading && (
                <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-10 flex items-center justify-center">
                    <Loader2 className="w-10 h-10 text-primary animate-spin" />
                </div>
            )}
            
            {calendarDays.map((day, idx) => {
                const dayRecords = getDayRecords(day);
                const isCurrentMonth = isSameMonth(day, monthStart);
                const dailyHours = calculateDailyHours(day);
                
                return (
                    <div 
                        key={idx} 
                        className={cn(
                            "p-2 min-h-[100px] border-r border-b border-secondary/10 flex flex-col group transition-colors",
                            !isCurrentMonth ? "bg-background-soft/30 grayscale-[0.8] opacity-30" : "hover:bg-primary/5 cursor-default",
                            isToday(day) && "bg-accent/5 ring-1 ring-accent/30 inset-0"
                        )}
                    >
                        <div className="flex justify-between items-start mb-1">
                            <span className={cn(
                                "text-sm font-bold w-7 h-7 flex items-center justify-center rounded-lg",
                                isToday(day) ? "bg-accent text-accent-foreground" : "text-muted-foreground"
                            )}>
                                {format(day, 'd')}
                            </span>
                            {isCurrentMonth && parseFloat(dailyHours) > 0 && (
                                <span className="text-[10px] font-black text-primary bg-primary/10 px-1.5 rounded-md">
                                    {dailyHours}h
                                </span>
                            )}
                        </div>
                        
                        <div className="flex flex-col gap-1 overflow-hidden mt-1">
                            {dayRecords.map(record => (
                                <div 
                                    key={record.id}
                                    className={cn(
                                        "text-[9px] px-1.5 py-0.5 rounded flex items-center justify-between font-bold",
                                        record.type === 'in' ? "bg-green-50 text-green-700 border border-green-200" : "bg-orange-50 text-orange-700 border border-orange-200"
                                    )}
                                >
                                    <span>{record.type === 'in' ? '→' : '←'} {format(record.timestamp.toDate(), 'HH:mm')}</span>
                                    {record.type === 'in' && <MapPin className="w-2 h-2 opacity-50" />}
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
        
        {/* Footer info */}
        <div className="p-6 bg-background-soft border-t border-secondary/20 text-xs text-muted-foreground flex justify-center gap-10">
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-green-50 border border-green-200" /> Ingreso
            </div>
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-orange-50 border border-orange-200" /> Egreso
            </div>
            <div className="flex items-center gap-2 italic">
                Cálculo basado en registros consecutivos 'In-Out' del mismo día.
            </div>
        </div>
      </div>
    </div>
  );
}
