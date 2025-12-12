import React, { createContext, useContext, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

// Simple auth context to gate dashboard until login
export type AuthContextType = {
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};
const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('AuthContext not found');
  return ctx;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('pariaj_authed') === 'true';
  });

  async function login(email: string, password: string) {
    // Basic client-side validation; replace with real API when available
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const passOk = password.length >= 6;
    if (!emailOk || !passOk) {
      throw new Error('Invalid email or password');
    }
    // Simulate success
    setIsAuthenticated(true);
    localStorage.setItem('pariaj_authed', 'true');
  }

  function logout() {
    setIsAuthenticated(false);
    localStorage.removeItem('pariaj_authed');
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function RequireAuth() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
