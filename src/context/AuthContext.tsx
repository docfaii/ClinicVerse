'use client';

import { type User, UserRole } from '@/types';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { mockUsers } from '@/config/site'; // For simulation

interface AuthContextType {
  user: User | null;
  login: (email: string) => Promise<void>; // Simulate login with email
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate checking for an existing session
    const storedUser = localStorage.getItem('clinicUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string) => {
    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    const foundUser = Object.values(mockUsers).find(u => u.email === email);
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('clinicUser', JSON.stringify(foundUser));
    } else {
      // For testing, if not a mock user, create a default Admin
      // In a real app, this would be an error or specific logic
      const defaultUser: User = { id: 'temp', name: 'Test User', email, role: UserRole.Admin, avatar: 'https://placehold.co/100x100' };
      setUser(defaultUser);
      localStorage.setItem('clinicUser', JSON.stringify(defaultUser));
      // throw new Error('User not found'); // Or handle appropriately
    }
    setLoading(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('clinicUser');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAuthenticated: !!user }}>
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
