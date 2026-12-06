'use client';

import { useState, useEffect, useCallback } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('instructor:user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('instructor:user');
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback((userData: User, token: string, sessionToken?: string) => {
    localStorage.setItem('instructor:token', token);
    localStorage.setItem('instructor:user', JSON.stringify(userData));
    if (sessionToken) {
      localStorage.setItem('instructor:sessionToken', sessionToken);
    }
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('instructor:token');
    localStorage.removeItem('instructor:user');
    localStorage.removeItem('instructor:sessionToken');
    setUser(null);
  }, []);

  const updateUser = useCallback((userData: Partial<User>) => {
    const currentUser = user;
    if (currentUser) {
      const updatedUser = { ...currentUser, ...userData };
      localStorage.setItem('instructor:user', JSON.stringify(updatedUser));
      setUser(updatedUser);
    }
  }, [user]);

  return { user, loading, login, logout, updateUser, isAuthenticated: !!user };
}
