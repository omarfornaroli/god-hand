'use client';

import { useState, useEffect } from 'react';

interface User {
  id: string;
  email: string;
  firstName: string;
  role: 'admin' | 'client';
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Este código se ejecuta de forma segura en el cliente después de que el componente se monta
    const sessionToken = localStorage.getItem('sessionToken');
    const storedUser = localStorage.getItem('user');

    if (sessionToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setToken(sessionToken);
      } catch (e) {
        // Si hay un error al parsear, limpia los datos corruptos
        localStorage.removeItem('sessionToken');
        localStorage.removeItem('user');
      }
    }
    setLoading(false); // Termina la carga una vez que se ha verificado el estado
  }, []);

  const logout = () => {
    localStorage.removeItem('sessionToken');
    localStorage.removeItem('user');
    setUser(null);
    setToken(null);
    // Forzar un refresco completo para asegurar que todos los estados se reinicien
    window.location.href = '/'; 
  };

  return { user, token, logout, loading, isAuthenticated: !!user };
}
