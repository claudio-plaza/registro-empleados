'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/config';
import { Employee } from '@/types';

interface AuthContextType {
  user: User | null;
  userData: Employee | null;
  loading: boolean;
  isAdmin: boolean;
  isSecretario: boolean;
  isEmpleado: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userData: null,
  loading: true,
  isAdmin: false,
  isSecretario: false,
  isEmpleado: false,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      
      if (user) {
        // Buscamos el documento del empleado por su email, ya que el ID del documento es el DNI
        const q = query(collection(db, 'employees'), where('email', '==', user.email));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          setUserData(querySnapshot.docs[0].data() as Employee);
        } else {
          // Si no existe, probamos por UID (por si acaso el admin lo creó así)
          const userDoc = await getDoc(doc(db, 'employees', user.uid));
          if (userDoc.exists()) {
            setUserData(userDoc.data() as Employee);
          }
        }
      } else {
        setUserData(null);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value = {
    user,
    userData,
    loading,
    isAdmin: userData?.role?.toLowerCase() === 'admin',
    isSecretario: userData?.role?.toLowerCase() === 'secretario',
    isEmpleado: userData?.role?.toLowerCase() === 'empleado',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
