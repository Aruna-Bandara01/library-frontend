import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AuthService from '../services/AuthService';
import { User } from '../models/User';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (token && userData) {
      try {
        setUser(new User(JSON.parse(userData)));
      } catch (e) {
        console.error("Failed to parse user data", e);
        // localStorage.removeItem('user');
        // localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (nic, password) => {
    const result = await AuthService.login(nic, password);

    if (result.success) {
      localStorage.setItem('token', result.accessToken);
      localStorage.setItem('refresh', result.refreshToken);
      localStorage.setItem('user', JSON.stringify(result.user));
      setUser(result.user);
      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  };

  const register = async (userData) => {
    const result = await AuthService.register(userData);

    if (result.success) {
      localStorage.setItem('token', result.accessToken);
      localStorage.setItem('refresh', result.refreshToken);
      localStorage.setItem('user', JSON.stringify(result.user));
      setUser(result.user);
      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem('refresh');
    if (refreshToken) {
      await AuthService.logout(refreshToken);
    }

    localStorage.removeItem('token');
    localStorage.removeItem('refresh');
    localStorage.removeItem('user');
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      register,
      logout,
      isAuthenticated: !!user,
      loading
    }}>
      {children}
    </AuthContext.Provider>
  );
};