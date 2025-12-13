import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../lib/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Initial Session Check (Hydration)
  useEffect(() => {
    const checkSession = async () => {
      try {
        const currentUser = await api.auth.me();
        setUser(currentUser);
      } catch (err) {
        console.error("Session check failed", err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const user = await api.auth.login(email, password);
      setUser(user);
    } catch (error) {
      throw error;
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      await api.auth.register(name, email, password);
      // Auto-login is optional, but usually register redirects to login or auto-logs in.
      // Based on prompt: "Se sucesso: Mostrar mensagem... Redirecionar para /login."
      // So we don't set user here, the component handles the redirect.
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    await api.auth.logout();
    setUser(null);
    // Force clean state
    window.location.href = '/#/login'; 
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, loading }}>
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