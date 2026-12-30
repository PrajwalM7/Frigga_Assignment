import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('relaydesk_user') || 'null'); } catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('relaydesk_token')));
  useEffect(() => {
    if (!localStorage.getItem('relaydesk_token')) { setLoading(false); return; }
    api.get('/auth/me').then(({ data }) => {
      setUser(data.user); localStorage.setItem('relaydesk_user', JSON.stringify(data.user));
    }).catch(() => { setUser(null); }).finally(() => setLoading(false));
  }, []);
  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('relaydesk_token', data.token);
    localStorage.setItem('relaydesk_user', JSON.stringify(data.user));
    setUser(data.user);
  };
  const register = async payload => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('relaydesk_token', data.token);
    localStorage.setItem('relaydesk_user', JSON.stringify(data.user));
    setUser(data.user);
  };
  const logout = () => {
    localStorage.removeItem('relaydesk_token'); localStorage.removeItem('relaydesk_user'); setUser(null);
  };
  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
