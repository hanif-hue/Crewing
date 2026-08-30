import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY = 'maritime_ops_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch (e) {
      // ignore
    }
    setLoading(false);
  }, []);

  // MOCK auth: any valid-looking email + password >= 4 chars logs in.
  const login = async (email, password) => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Format email tidak valid');
    }
    if (!password || password.length < 4) {
      throw new Error('Password minimal 4 karakter');
    }
    const name = email.split('@')[0].replace(/[._]/g, ' ');
    const u = {
      email,
      name: name.replace(/\b\w/g, (c) => c.toUpperCase()),
      initials: name.slice(0, 2).toUpperCase(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    setUser(u);
    return u;
  };

  const register = async (name, email, password) => {
    if (!name) throw new Error('Nama wajib diisi');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Format email tidak valid');
    }
    if (!password || password.length < 4) {
      throw new Error('Password minimal 4 karakter');
    }
    const u = { email, name, initials: name.slice(0, 2).toUpperCase() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    setUser(u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
