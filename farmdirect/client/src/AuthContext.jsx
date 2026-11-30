import { createContext, useContext, useState } from 'react';
import { api } from './api';

const Ctx = createContext();
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));

  const save = (d) => {
    localStorage.setItem('accessToken', d.accessToken); localStorage.setItem('refreshToken', d.refreshToken);
    localStorage.setItem('user', JSON.stringify(d.user)); setUser(d.user);
  };
  const login = async (form) => save(await api('/auth/login', { method: 'POST', body: form }));
  const register = async (form) => save(await api('/auth/register', { method: 'POST', body: form }));
  const logout = async () => { try { await api('/auth/logout', { method: 'POST' }); } catch {} localStorage.clear(); setUser(null); };

  return <Ctx.Provider value={{ user, login, register, logout }}>{children}</Ctx.Provider>;
}
