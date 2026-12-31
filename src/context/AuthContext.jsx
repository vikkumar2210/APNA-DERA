import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, setAccessToken } from '../services/apiClient';
import { connectSocket, disconnectSocket } from '../services/chatService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [backendStatus, setBackendStatus] = useState({
    checked: false,
    online: false,
    otpProviders: { email: false, sms: false },
    database: 'unknown',
  });

  const refreshHealthAndSession = useCallback(async () => {
    setAuthLoading(true);
    try {
      const health = await apiRequest('/api/health', {}, false);
      setBackendStatus({
        checked: true,
        online: true,
        otpProviders: health.otpProviders || { email: false, sms: false },
        database: health.database || 'connected',
      });

      // Attempt silent refresh from HTTP-only cookie
      try {
        const refreshed = await apiRequest('/api/auth/refresh', { method: 'POST' }, false);
        setAccessToken(refreshed.accessToken);
        setUser(refreshed.user);
        connectSocket();
      } catch {
        setAccessToken(null);
        setUser(null);
      }
    } catch {
      setBackendStatus({
        checked: true,
        online: false,
        otpProviders: { email: false, sms: false },
        database: 'offline',
      });
      setAccessToken(null);
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshHealthAndSession();
    return () => disconnectSocket();
  }, [refreshHealthAndSession]);

  const register = useCallback(async (payload) => {
    const res = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, false);
    setAccessToken(res.accessToken);
    setUser(res.user);
    connectSocket();
    return res;
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }, false);
    setAccessToken(res.accessToken);
    setUser(res.user);
    connectSocket();
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' }, false);
    } catch {
      // ignore network errors on logout
    }
    setAccessToken(null);
    setUser(null);
    disconnectSocket();
  }, []);

  const updateProfile = useCallback(async (updates) => {
    const res = await apiRequest('/api/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setUser(res.user);
    return res.user;
  }, []);

  const changePassword = useCallback(async (payload) => {
    const res = await apiRequest('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.accessToken) {
      setAccessToken(res.accessToken);
    }
    return res;
  }, []);

  const sendOtp = useCallback((target, purpose = 'VERIFY_ACCOUNT') => {
    return apiRequest('/api/auth/otp/send', {
      method: 'POST',
      body: JSON.stringify({ target, purpose }),
    }, false);
  }, []);

  const verifyOtp = useCallback(async (target, otpCode, purpose = 'VERIFY_ACCOUNT') => {
    const res = await apiRequest('/api/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ target, otpCode, purpose }),
    }, false);
    if (purpose === 'VERIFY_ACCOUNT' && user) {
      setUser((prev) => (prev ? { ...prev, isVerified: true } : prev));
    }
    return res;
  }, [user]);

  const forgotPassword = useCallback((identifier) => {
    return apiRequest('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    }, false);
  }, []);

  const resetPassword = useCallback((payload) => {
    return apiRequest('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        authLoading,
        backendStatus,
        refreshHealthAndSession,
        register,
        login,
        logout,
        updateProfile,
        changePassword,
        sendOtp,
        verifyOtp,
        forgotPassword,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
