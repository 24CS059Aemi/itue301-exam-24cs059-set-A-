import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('swiftparcel-session') || 'null');
      return saved?.token && saved?.customer
        ? { customer: saved.customer, token: saved.token, role: saved.customer.role }
        : { customer: null, token: null, role: null };
    } catch {
      return { customer: null, token: null, role: null };
    }
  });

  const login = useCallback(async (credentials, isRegister = false) => {
    const response = await fetch(`${API_URL}/api/v1/auth/${isRegister ? 'register' : 'login'}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Unable to sign in');

    if (isRegister) return data;
    const nextSession = { customer: data.customer, token: data.token, role: data.customer.role };
    localStorage.setItem('swiftparcel-session', JSON.stringify(nextSession));
    setSession(nextSession);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('swiftparcel-session');
    setSession({ customer: null, token: null, role: null });
  }, []);

  const value = useMemo(() => ({ ...session, login, logout }), [session, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
