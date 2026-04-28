import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User } from '../types';

export type LoginResult = { ok: true; role: User['role'] } | { ok: false };

interface AuthContextType {
  currentUser: User | null;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => void;
  isAuthenticated: boolean;
  isHead: boolean;
  isLecturer: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface LecturerAccount {
  id: string;
  name: string;
  email: string;
  department: string;
  password: string;
  role: 'lecturer';
}

interface StudentAccount {
  id: string;
  name: string;
  email: string;
  password: string;
}

const mockUsers: User[] = [
  {
    id: '1',
    name: 'Dr. Elias Kemal',
    role: 'head',
    department: 'Computer Science',
    email: 'head@haramaya.edu'
  },
  {
    id: '2',
    name: 'Prof. Sarah Johnson',
    role: 'lecturer',
    department: 'Computer Science',
    email: 'lecturer@haramaya.edu'
  }
];

function readUserFromStorage(): User | null {
  try {
    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) return null;
    const parsed = JSON.parse(savedUser) as User;
    return parsed?.role ? parsed : null;
  } catch {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(readUserFromStorage);

  const parseArrayFromStorage = <T,>(key: string): T[] => {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const login = async (email: string, password: string): Promise<LoginResult> => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPassword = password.trim();

    const lecturerAccounts = parseArrayFromStorage<LecturerAccount>('lecturerAccounts');

    const lecturerMatch = lecturerAccounts.find(
      (account) =>
        account.email?.trim().toLowerCase() === normalizedEmail &&
        account.password?.trim() === normalizedPassword
    );
    if (lecturerMatch) {
      const lecturerUser: User = {
        id: lecturerMatch.id,
        name: lecturerMatch.name,
        role: 'lecturer',
        department: lecturerMatch.department,
        email: lecturerMatch.email
      };
      setCurrentUser(lecturerUser);
      localStorage.setItem('currentUser', JSON.stringify(lecturerUser));
      localStorage.setItem('user', JSON.stringify(lecturerUser));
      return { ok: true, role: 'lecturer' };
    }

    const headPassword = localStorage.getItem('headPassword') || 'password';
    const validCredentials: { [key: string]: string } = {
      'head@haramaya.edu': headPassword,
      'lecturer@haramaya.edu': 'password'
    };

    if (validCredentials[normalizedEmail] && normalizedPassword === validCredentials[normalizedEmail]) {
      const user = mockUsers.find((u) => u.email?.trim().toLowerCase() === normalizedEmail);
      if (user) {
        setCurrentUser(user);
        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('user', JSON.stringify(user));
        return { ok: true, role: user.role };
      }
    }

    const studentAccounts = parseArrayFromStorage<StudentAccount>('studentAccounts');
    const studentByEmail = studentAccounts.find(
      (account) => account.email?.trim().toLowerCase() === normalizedEmail
    );
    const student = studentAccounts.find(
      (account) =>
        account.email?.trim().toLowerCase() === normalizedEmail &&
        account.password?.trim() === normalizedPassword
    );
    if (student) {
      const studentUser: User = {
        id: student.id,
        name: student.name,
        role: 'student',
        department: 'General',
        email: student.email
      };
      setCurrentUser(studentUser);
      localStorage.setItem('currentUser', JSON.stringify(studentUser));
      localStorage.setItem('user', JSON.stringify(studentUser));
      return { ok: true, role: 'student' };
    }

    if (studentByEmail && !studentByEmail.password) {
      const upgradedStudents = studentAccounts.map((account) =>
        account.id === studentByEmail.id ? { ...account, password: normalizedPassword } : account
      );
      localStorage.setItem('studentAccounts', JSON.stringify(upgradedStudents));

      const upgradedStudent: User = {
        id: studentByEmail.id,
        name: studentByEmail.name,
        role: 'student',
        department: 'General',
        email: studentByEmail.email
      };
      setCurrentUser(upgradedStudent);
      localStorage.setItem('currentUser', JSON.stringify(upgradedStudent));
      localStorage.setItem('user', JSON.stringify(upgradedStudent));
      return { ok: true, role: 'student' };
    }

    try {
      const legacyUserRaw = localStorage.getItem('user');
      const legacyUser = legacyUserRaw ? JSON.parse(legacyUserRaw) : null;
      const legacyEmail = legacyUser?.email?.trim?.().toLowerCase?.();

      if (legacyEmail === normalizedEmail && legacyUser?.name) {
        const migratedStudent: StudentAccount = {
          id: `student-${Date.now()}`,
          name: legacyUser.name,
          email: normalizedEmail,
          password: normalizedPassword
        };

        localStorage.setItem('studentAccounts', JSON.stringify([...studentAccounts, migratedStudent]));

        const migratedUser: User = {
          id: migratedStudent.id,
          name: migratedStudent.name,
          role: 'student',
          department: 'General',
          email: migratedStudent.email
        };
        setCurrentUser(migratedUser);
        localStorage.setItem('currentUser', JSON.stringify(migratedUser));
        localStorage.setItem('user', JSON.stringify(migratedUser));
        return { ok: true, role: 'student' };
      }
    } catch {
      // ignore malformed legacy `user` data
    }

    return { ok: false };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('user');
  };

  const isAuthenticated = !!currentUser;
  const isHead = isAuthenticated && currentUser?.role === 'head';
  const isLecturer = isAuthenticated && currentUser?.role === 'lecturer';

  return (
    <AuthContext.Provider value={{
      currentUser,
      login,
      logout,
      isAuthenticated,
      isHead,
      isLecturer
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
