import { createContext, useContext, useEffect, useState } from 'react';
import { getMe, login as loginApi, logout as logoutApi } from '../api/auth';
import { TOKEN_KEY } from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, restore the session from the token saved in localStorage.
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      setLoading(false);
      return;
    }

    getMe()
      .then(setUser)
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const data = await loginApi({ email, password });

    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);

    return data.user;
  }

  async function logout() {
    try {
      await logoutApi();
    } catch {
      // Even if the server call fails, the local session must be cleared.
    }

    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  const value = {
    user,
    loading,
    isAdmin: user?.role === 'admin',
    isTeacher: user?.role === 'teacher',
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === null) {
    throw new Error('useAuth doit être utilisé à l\'intérieur de <AuthProvider>.');
  }

  return context;
}
