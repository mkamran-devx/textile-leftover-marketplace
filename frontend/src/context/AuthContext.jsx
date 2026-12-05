import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { mockUsers } from '../data/mockData';

const AuthContext = createContext(null);
const KEY = 'textilelink.userId';

function readUser() {
  try {
    const id = sessionStorage.getItem(KEY);
    return id ? Object.values(mockUsers).find((user) => user.id === id) || null : null;
  } catch {
    return null;
  }
}

/**
 * Tracks the signed-in demo user. Survives page refresh within the browser tab.
 * @param {{ children: React.ReactNode }} props
 */
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(readUser);

  const login = useCallback((user) => {
    try {
      sessionStorage.setItem(KEY, user.id);
    } catch {
      /* storage unavailable */
    }
    setCurrentUser(user);
  }, []);

  const logout = useCallback(() => {
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      /* storage unavailable */
    }
    setCurrentUser(null);
  }, []);

  const value = useMemo(() => ({ currentUser, login, logout }), [currentUser, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * Returns { currentUser, login(user), logout() }. currentUser is null when signed out.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return context;
}