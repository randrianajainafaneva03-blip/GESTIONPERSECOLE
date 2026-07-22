/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Notification, Parametres, DashboardStats } from '../types';

interface AuthContextType {
  token: string | null;
  user: User | null;
  parametres: Parametres | null;
  notifications: Notification[];
  stats: DashboardStats | null;
  loading: boolean;
  login: (username: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateUserPassword: (oldP: string, newP: string) => Promise<{ success: boolean; error?: string }>;
  refreshData: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  updateParametres: (data: Partial<Parametres>) => Promise<boolean>;
  triggerBackup: () => Promise<{ success: boolean; message: string; timestamp: string; summary: string }>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(null);
  const [parametres, setParametres] = useState<Parametres | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Charger le profil de l'utilisateur à partir du token JWT
  const fetchProfile = async (currentToken: string) => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        // Token corrompu ou expiré
        logout();
      }
    } catch {
      logout();
    }
  };

  // Charger les données annexes (paramètres, notifications, stats du tableau de bord)
  const refreshData = async () => {
    if (!token) return;
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const [pRes, nRes, sRes] = await Promise.all([
        fetch('/api/parametres', { headers }),
        fetch('/api/notifications', { headers }),
        fetch('/api/dashboard/stats', { headers }),
      ]);

      if (pRes.ok) setParametres(await pRes.json());
      if (nRes.ok) setNotifications(await nRes.json());
      if (sRes.ok) setStats(await sRes.json());
    } catch (e) {
      console.error('Erreur lors de la récupération des données système:', e);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        await fetchProfile(token);
      }
      setLoading(false);
    };
    initAuth();
  }, [token]);

  // rafraîchir périodiquement (Polling à intervalle régulier de 8 secondes pour simuler du temps réel)
  useEffect(() => {
    if (token && user) {
      refreshData();
      const interval = setInterval(refreshData, 8000);
      return () => clearInterval(interval);
    }
  }, [token, user]);

  const login = async (username: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password: pass }),
      });
      if (!res.ok) {
        const errorData = await res.json();
        return { success: false, error: errorData.error || 'Identifiants invalides' };
      }
      const data = await res.json();
      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data.user);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Erreur réseau lors de l\'authentification' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setNotifications([]);
    setStats(null);
  };

  const updateUserPassword = async (oldP: string, newP: string) => {
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ oldPassword: oldP, newPassword: newP })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Erreur de mise à jour' };
      }
      return { success: true };
    } catch {
      return { success: false, error: 'Connexion serveur échouée' };
    }
  };

  const markNotificationRead = async (id: string) => {
    try {
      const res = await fetch(`/api/notifications/${id}/lire`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, luPar: [...n.luPar, user?.id || ''] } : n))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      const res = await fetch('/api/notifications/lire-tout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => ({ ...n, luPar: [...n.luPar, user?.id || ''] }))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const updateParametres = async (data: Partial<Parametres>) => {
    try {
      const res = await fetch('/api/parametres', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        setParametres(await res.json());
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const triggerBackup = async () => {
    const res = await fetch('/api/parametres/backup', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) {
      throw new Error('Impossible d\'effectuer la sauvegarde.');
    }
    return await res.json();
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        parametres,
        notifications,
        stats,
        loading,
        login,
        logout,
        updateUserPassword,
        refreshData,
        markNotificationRead,
        markAllNotificationsRead,
        updateParametres,
        triggerBackup,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être imbriqué dans AuthProvider');
  }
  return context;
}
