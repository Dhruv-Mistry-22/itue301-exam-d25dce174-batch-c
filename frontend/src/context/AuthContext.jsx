import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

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
    const response = await fetch(`${API_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || 'Unable to sign in.');
    }
    saveSession(result.data);
  }

  async function register(customer) {
    const response = await fetch(`${API_URL}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customer)
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || 'Unable to create your account.');
    }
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
