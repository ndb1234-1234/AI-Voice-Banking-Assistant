import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api/apiClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accounts, setAccounts] = useState([]);
  const [activeAccount, setActiveAccount] = useState(null);

  // Global transfer review & authorization modal state
  const [pendingTransfer, setPendingTransfer] = useState(null);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);

  const triggerTransferReview = (details) => {
    setPendingTransfer(details);
    setIsTransferModalOpen(true);
  };

  const closeTransferReview = () => {
    setIsTransferModalOpen(false);
    setPendingTransfer(null);
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    if (api.token) {
      try {
        const profile = await api.getProfile();
        setUser(profile);
        await refreshAccounts();
      } catch (err) {
        console.warn('Session expired or invalid:', err);
        api.setTokens(null, null);
        setUser(null);
      }
    }
    setLoading(false);
  };

  const refreshAccounts = async () => {
    try {
      const data = await api.getAccounts();
      setAccounts(data || []);
      if (data && data.length > 0 && !activeAccount) {
        setActiveAccount(data[0]);
      }
    } catch (err) {
      console.error('Error fetching accounts:', err);
    }
  };

  const login = async (email, password) => {
    const data = await api.login(email, password);
    setUser({
      id: data.userId,
      email: data.email,
      fullName: data.fullName,
      role: data.role
    });
    await refreshAccounts();
    return data;
  };

  const register = async (fullName, email, phone, password) => {
    const data = await api.register(fullName, email, phone, password);
    setUser({
      id: data.userId,
      email: data.email,
      fullName: data.fullName,
      role: data.role
    });
    await refreshAccounts();
    return data;
  };

  const logout = async () => {
    await api.logout();
    setUser(null);
    setAccounts([]);
    setActiveAccount(null);
  };

  const totalBalance = accounts.reduce(
    (sum, acc) => sum + (parseFloat(acc.balance) || 0),
    0
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        accounts,
        activeAccount,
        setActiveAccount,
        totalBalance,
        login,
        register,
        logout,
        refreshAccounts,
        checkAuth,
        pendingTransfer,
        setPendingTransfer,
        isTransferModalOpen,
        setIsTransferModalOpen,
        triggerTransferReview,
        closeTransferReview
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
