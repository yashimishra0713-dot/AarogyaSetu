import { createContext, useContext, useState, useCallback } from 'react';
import { INITIAL_USERS } from '../lib/mockData';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('aarogya_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('aarogya_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [showPhoneModal, setShowPhoneModal] = useState(false);

  const login = useCallback((email, password) => {
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) return { error: 'Invalid email or password' };
    const { password: _, ...safeUser } = user;
    setCurrentUser(safeUser);
    localStorage.setItem('aarogya_current_user', JSON.stringify(safeUser));
    if (!safeUser.phone) setShowPhoneModal(true);
    else setShowPhoneModal(true); // always show for demo
    return { user: safeUser };
  }, [users]);

  const signup = useCallback((name, email, password, role = 'patient') => {
    const exists = users.find(u => u.email === email);
    if (exists) return { error: 'Email already registered' };
    const newUser = {
      id: `u${Date.now()}`,
      name,
      email,
      password,
      role,
      phone: '',
      avatar: name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
    };
    const updated = [...users, newUser];
    setUsers(updated);
    localStorage.setItem('aarogya_users', JSON.stringify(updated));
    const { password: _, ...safeUser } = newUser;
    setCurrentUser(safeUser);
    localStorage.setItem('aarogya_current_user', JSON.stringify(safeUser));
    setShowPhoneModal(true);
    return { user: safeUser };
  }, [users]);

  const updatePhone = useCallback((phone) => {
    if (!currentUser) return;
    const updated = { ...currentUser, phone };
    setCurrentUser(updated);
    localStorage.setItem('aarogya_current_user', JSON.stringify(updated));
    setUsers(prev => {
      const u = prev.map(u => u.id === currentUser.id ? { ...u, phone } : u);
      localStorage.setItem('aarogya_users', JSON.stringify(u));
      return u;
    });
    setShowPhoneModal(false);
    console.log(`[Mock SMS] Phone ${phone} registered. You will receive queue updates here.`);
  }, [currentUser]);

  const logout = useCallback(() => {
    setCurrentUser(null);
    localStorage.removeItem('aarogya_current_user');
  }, []);

  return (
    <AuthContext.Provider value={{
      currentUser,
      showPhoneModal,
      setShowPhoneModal,
      login,
      signup,
      logout,
      updatePhone,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
