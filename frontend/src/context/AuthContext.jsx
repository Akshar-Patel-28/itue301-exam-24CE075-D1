import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const readStoredAuth = () => {
  try {
    const raw = localStorage.getItem('sp_auth');
    return raw ? JSON.parse(raw) : { customer: null, token: null, role: null };
  } catch {
    return { customer: null, token: null, role: null };
  }
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(readStoredAuth);

  const login = (customer, token) => {
    const next = {
      customer,
      token,
      role: customer?.role || null,
    };
    localStorage.setItem('sp_auth', JSON.stringify(next));
    setAuth(next);
  };

  const logout = () => {
    localStorage.removeItem('sp_auth');
    setAuth({ customer: null, token: null, role: null });
  };

  return (
    <AuthContext.Provider
      value={{
        customer: auth.customer,
        token: auth.token,
        role: auth.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
