import { createContext, useContext, useMemo, useState } from 'react';
import { apiRequest } from '../api.js';

const AuthContext = createContext(null);

function readSession() {
  try {
    const saved = JSON.parse(localStorage.getItem('swiftparcel-session') || 'null');
    return saved && saved.token ? saved : { customer: null, token: null, role: null };
  } catch {
    return { customer: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  function saveSession(nextSession) {
    const next = {
      customer: nextSession.customer,
      token: nextSession.token,
      role: nextSession.role
    };
    localStorage.setItem('swiftparcel-session', JSON.stringify(next));
    setSession(next);
  }

  async function login(email, password) {
    const data = await apiRequest('/api/v1/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    saveSession(data);
  }

  async function register(customer) {
    await apiRequest('/api/v1/auth/register', {
      method: 'POST',
      body: customer
    });
    await login(customer.email, customer.password);
  }

  function logout() {
    localStorage.removeItem('swiftparcel-session');
    setSession({ customer: null, token: null, role: null });
  }

  const value = useMemo(() => ({
    ...session,
    login,
    register,
    logout
  }), [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }
  return context;
}
