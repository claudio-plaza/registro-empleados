'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from './BaseComponents';
import { QrCode, LogOut, User, LayoutDashboard, Scan } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { useRouter } from 'next/navigation';

export default function NavBar() {
  const { user, userData, isAdmin, isSecretario, isEmpleado } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/');
  };

  const getLogoHref = () => {
    if (!user) return '/';
    if (isAdmin || isSecretario) return '/admin';
    return '/dashboard/empleado';
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-20">
                <div className="flex items-center">
                    <Link href={getLogoHref()} className="flex items-center gap-2 group">
                        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                            <QrCode className="text-white w-6 h-6" />
                        </div>
                        <span className="text-2xl font-black text-foreground tracking-tighter">
                            Health<span className="text-primary italic">Pass</span>
                        </span>
                    </Link>

                    {user && (
                        <div className="hidden md:flex items-center ml-10 space-x-4">
                            {(isAdmin || isSecretario) && (
                                <>
                                    <Link href="/admin" className="text-sm font-semibold px-4 py-2 rounded-xl hover:bg-secondary transition-colors flex items-center gap-2">
                                        <LayoutDashboard className="w-4 h-4" /> Gestión
                                    </Link>
                                    <Link href="/scanner" className="text-sm font-semibold px-4 py-2 rounded-xl hover:bg-secondary transition-colors flex items-center gap-2">
                                        <Scan className="w-4 h-4" /> Scanner
                                    </Link>
                                </>
                            )}
                            {isEmpleado && (
                                <Link href="/dashboard/empleado" className="text-sm font-semibold px-4 py-2 rounded-xl hover:bg-secondary transition-colors flex items-center gap-2">
                                    <QrCode className="w-4 h-4" /> Mi Carnet
                                </Link>
                            )}
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-4">
                    {user ? (
                        <div className="flex items-center gap-3">
                            <div className="hidden sm:block text-right mr-2">
                                <p className="text-xs font-bold text-foreground leading-tight">{userData?.name || user.email}</p>
                                <p className="text-[10px] text-primary uppercase tracking-wider font-bold">{userData?.role || 'Empleado'}</p>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-background-soft border border-secondary flex items-center justify-center overflow-hidden">
                                {userData?.photoUrl ? (
                                    <img src={userData.photoUrl} alt="Avatar" className="w-full h-full object-cover" />
                                ) : (
                                    <User className="w-5 h-5 text-muted-foreground" />
                                )}
                            </div>
                            <button 
                                onClick={handleLogout}
                                className="p-2.5 rounded-xl text-red-500 hover:bg-red-50 transition-colors"
                                title="Cerrar Sesión"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    ) : (
                        <Link href="/login">
                            <Button size="sm" className="rounded-xl px-5">Acceder</Button>
                        </Link>
                    )}
                </div>
            </div>
        </div>
    </nav>
  );
}
