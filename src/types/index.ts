export type UserRole = 'empleado' | 'secretario' | 'admin';

export interface Employee {
  dni: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  role: UserRole;
  photoUrl?: string;
  faceDescriptor?: number[];
  status: 'active' | 'inactive';
  createdAt: any; // Firestore Timestamp
}

export interface AttendanceRecord {
  id?: string;
  employeeDni: string;
  employeeName: string;
  timestamp: any; // Firestore Timestamp
  type: 'in' | 'out';
  observation?: string;
  location?: string;
}
