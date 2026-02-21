'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button, Card } from '@/components/ui/BaseComponents';
import { 
  UserPlus, 
  Search, 
  Filter, 
  Trash2, 
  Edit, 
  Calendar as CalendarIcon, 
  FileBarChart, 
  Users, 
  ShieldCheck, 
  Loader2 
} from 'lucide-react';
import Link from 'next/link';
import { Employee } from '@/types';
import { cn } from '@/lib/utils';
import { collection, query, getDocs, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

import AttendanceCalendar from '@/components/admin/AttendanceCalendar';

export default function AdminPage() {
  const { isAdmin } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState<{ dni: string, name: string } | null>(null);

  const fetchEmployees = async () => {
    try {
      const q = query(collection(db, 'employees'), orderBy('name', 'asc'));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({
        ...doc.data()
      })) as Employee[];
      setEmployees(data);
    } catch (err) {
      console.error("Error fetching employees:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleDelete = async (dni: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este empleado?')) {
      try {
        await deleteDoc(doc(db, 'employees', dni));
        setEmployees(employees.filter(e => e.dni !== dni));
      } catch (err) {
        console.error("Error deleting employee:", err);
      }
    }
  };

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    emp.dni.includes(searchTerm)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gestión de Personal</h1>
          <p className="text-muted-foreground">Administración centralizada de empleados y registros.</p>
        </div>
        <Link href="/admin/nuevo-empleado">
          <Button icon={UserPlus} className="rounded-2xl shadow-lg px-6 h-12">
            Registrar Empleado
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
        <div className="bg-white p-6 rounded-[2rem] border border-secondary/50 shadow-sm flex items-center justify-between">
            <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Total Personal</p>
                <p className="text-3xl font-extrabold text-foreground">{employees.length}</p>
            </div>
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                <Users className="w-6 h-6" />
            </div>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-secondary/50 shadow-sm flex items-center justify-between">
            <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Secretaría</p>
                <p className="text-3xl font-extrabold text-foreground">{employees.filter(e => e.role === 'secretario').length}</p>
            </div>
            <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center text-accent-foreground">
                <ShieldCheck className="w-6 h-6" />
            </div>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-secondary/50 shadow-sm flex items-center justify-between">
            <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Reportes</p>
                <p className="text-xs text-muted-foreground">Generar PDF Mensual</p>
            </div>
            <Button variant="outline" size="sm" icon={FileBarChart} className="rounded-xl">
              Exportar
            </Button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-secondary/50 overflow-hidden">
        <div className="p-6 border-b border-secondary/10 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/50" />
                <input 
                    type="text" 
                    placeholder="Buscar por nombre o DNI..." 
                    className="w-full pl-12 pr-4 py-3 rounded-2xl border border-secondary bg-background-soft focus:outline-none focus:ring-2 focus:ring-primary/50"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <Button variant="outline" icon={Filter} className="rounded-2xl">Filtros</Button>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead>
                    <tr className="bg-background-soft/50 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                        <th className="px-6 py-5">Empleado</th>
                        <th className="px-6 py-5">DNI</th>
                        <th className="px-6 py-5">Rol</th>
                        <th className="px-6 py-5">Estado</th>
                        <th className="px-6 py-5 text-right">Acciones</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-secondary/10">
                    {loading ? (
                        <tr>
                            <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                                <div className="flex justify-center mb-2"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                                Cargando personal...
                            </td>
                        </tr>
                    ) : filteredEmployees.length === 0 ? (
                        <tr>
                            <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                                No se encontraron empleados con los criterios de búsqueda.
                            </td>
                        </tr>
                    ) : (
                        filteredEmployees.map((emp) => (
                            <tr key={emp.dni} className="hover:bg-background-soft transition-colors group">
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl overflow-hidden bg-secondary flex items-center justify-center shadow-inner">
                                            {emp.photoUrl ? (
                                                <img src={emp.photoUrl} alt={emp.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="font-bold text-secondary-foreground">{emp.name.split(' ').map(n => n[0]).join('')}</span>
                                            )}
                                        </div>
                                        <div>
                                            <p className="font-bold text-foreground">{emp.name}</p>
                                            <p className="text-xs text-muted-foreground">{emp.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-5 font-mono text-sm text-muted-foreground">{emp.dni}</td>
                                <td className="px-6 py-5">
                                    <span className={cn(
                                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                                        emp.role === 'admin' ? "bg-primary/10 text-primary" : 
                                        emp.role === 'secretario' ? "bg-accent/10 text-accent-foreground" : 
                                        "bg-secondary/40 text-secondary-foreground"
                                    )}>
                                        {emp.role}
                                    </span>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                                        <span className="text-xs font-medium">Activo</span>
                                    </div>
                                </td>
                                <td className="px-6 py-5 text-right">
                                    <div className="flex justify-end gap-2">
                                        <Button 
                                            variant="outline" 
                                            size="sm" 
                                            icon={CalendarIcon} 
                                            className="rounded-xl w-10 h-10 p-0" 
                                            title="Ver Horas"
                                            onClick={() => setSelectedEmployee({ dni: emp.dni, name: emp.name })}
                                        >
                                          <span className="sr-only">Ver Horas</span>
                                        </Button>
                                        <Button variant="outline" size="sm" icon={Edit} className="rounded-xl w-10 h-10 p-0" title="Editar">
                                          <span className="sr-only">Editar</span>
                                        </Button>
                                        {isAdmin && (
                                            <Button 
                                                variant="outline" 
                                                size="sm" 
                                                icon={Trash2} 
                                                className="rounded-xl w-10 h-10 p-0 text-red-500 hover:bg-red-50" 
                                                onClick={() => handleDelete(emp.dni)}
                                                title="Eliminar"
                                            >
                                              <span className="sr-only">Eliminar</span>
                                            </Button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
      </div>
      
      {/* Disclaimer Section */}
      <div className="mt-12 p-8 bg-secondary/10 rounded-[2.5rem] border border-secondary/30 flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1">
              <h4 className="text-lg font-bold mb-2">Panel Administrativo HealthPass</h4>
              <p className="text-sm text-muted-foreground">Como administrador o secretario, tienes acceso a la edición de perfiles sensibles. Asegúrate de verificar los datos de DNI antes de guardar cambios, ya que se utilizan para la generación del Carnet Digital.</p>
          </div>
          <Button variant="secondary" className="rounded-2xl h-14" icon={Users}>
            Ver Auditoría
          </Button>
      </div>

      {/* Calendar Modal */}
      {selectedEmployee && (
        <AttendanceCalendar 
            employeeDni={selectedEmployee.dni}
            employeeName={selectedEmployee.name}
            onClose={() => setSelectedEmployee(null)}
        />
      )}
    </div>
  );
}
