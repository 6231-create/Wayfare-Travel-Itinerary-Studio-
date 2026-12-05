import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('wf_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('wf_token')));
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshNotifications = useCallback(async () => {
    if (!localStorage.getItem('wf_token')) {
      setUnreadCount(0);
      return;
    }
    try {
      const { data } = await api.get('/notifications');
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // ignore
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem('wf_token')) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      localStorage.setItem('wf_user', JSON.stringify(data.user));
      await refreshNotifications();
    } catch {
      localStorage.removeItem('wf_token');
      localStorage.removeItem('wf_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [refreshNotifications]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
      setUnreadCount(0);
    };
    window.addEventListener('wf:unauthorized', onUnauthorized);
    return () => window.removeEventListener('wf:unauthorized', onUnauthorized);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('wf_token', data.token);
    localStorage.setItem('wf_user', JSON.stringify(data.user));
    setUser(data.user);
    await refreshUser();
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('wf_token', data.token);
    localStorage.setItem('wf_user', JSON.stringify(data.user));
    setUser(data.user);
    setUnreadCount(0);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('wf_token');
    localStorage.removeItem('wf_user');
    setUser(null);
    setUnreadCount(0);
  };

  const toggleSaveDestination = async (destId) => {
    if (!user) {
      toast.error('Sign in to save destinations to your wishlist.');
      return;
    }
    try {
      const { data } = await api.post(`/auth/saved-destinations/${destId}`);
      setUser((prev) => (prev ? { ...prev, savedDestinations: data.savedDestinations } : prev));
      toast.success(data.message);
    } catch {
      toast.error('Unable to update saved destinations');
    }
  };

  const toggleSavePackage = async (pkgId) => {
    if (!user) {
      toast.error('Sign in to save packages to your wishlist.');
      return;
    }
    try {
      const { data } = await api.post(`/auth/saved-packages/${pkgId}`);
      setUser((prev) => (prev ? { ...prev, savedPackages: data.savedPackages } : prev));
      toast.success(data.message);
    } catch {
      toast.error('Unable to update saved packages');
    }
  };

  const getDashboardPath = (role = user?.role) => {
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'provider') return '/provider/dashboard';
    return '/traveller/dashboard';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        unreadCount,
        setUnreadCount,
        login,
        register,
        logout,
        refreshUser,
        refreshNotifications,
        toggleSaveDestination,
        toggleSavePackage,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
