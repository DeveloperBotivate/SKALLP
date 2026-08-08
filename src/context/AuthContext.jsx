import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const PERSONAS = [
  {
    role: 'purchase_officer',
    name: 'Rajesh Sharma',
    email: 'purchase.raigarh@skallp.in',
    title: 'Purchase Officer (Raigarh Plant)',
    location: 'Raigarh Branch',
    badgeClass: 'bg-blue-600 text-white',
    description: 'Uploads bills, attaches PO/Challan, raises payment requests, answers HO queries'
  },
  {
    role: 'purchase_officer_kanker',
    actualRole: 'purchase_officer',
    name: 'Vikram Sen',
    email: 'purchase.kanker@skallp.in',
    title: 'Purchase Officer (Kanker Mining Site)',
    location: 'Kanker Site',
    badgeClass: 'bg-sky-600 text-white',
    description: 'Mining RA bills, contractor payments, earthmoving logistics'
  },
  {
    role: 'ho_verifier',
    name: 'Pooja Agrawal',
    email: 'verifier.raipur@skallp.in',
    title: 'HO Bill Verification Officer',
    location: 'Raipur Head Office',
    badgeClass: 'bg-emerald-600 text-white',
    description: 'Reviews docs, detects duplicates, raises queries back to branch, approves payable amount'
  },
  {
    role: 'ca',
    name: 'Sanjay Singhal (FCA)',
    email: 'ca.raipur@skallp.in',
    title: 'CA / Final Payment Authority',
    location: 'Raipur Head Office',
    badgeClass: 'bg-purple-700 text-white',
    description: 'Reviews vendor snapshot, executes partial/full payment, enters UTR, uploads RTGS proof'
  },
  {
    role: 'admin',
    name: 'System Administrator',
    email: 'admin@skallp.in',
    title: 'Admin / Master Manager',
    location: 'Raipur Head Office',
    badgeClass: 'bg-slate-800 text-white',
    description: 'Vendor Master, Bank detail authorization, Branch/Project masters, Immutable audit logs'
  }
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('skallp_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function initAuth() {
      const savedToken = localStorage.getItem('skallp_token');
      if (savedToken) {
        try {
          const res = await api.getMe();
          if (res.success && res.user) {
            setUser(res.user);
          } else {
            logout();
          }
        } catch (err) {
          console.warn('Session refresh failed, performing default login:', err);
          // Default to Purchase Officer for instant demo
          await switchPersona('purchase_officer');
        }
      } else {
        // Default login as Purchase Officer for instant out-of-the-box demo
        await switchPersona('purchase_officer');
      }
      setLoading(false);
    }
    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.login(email, password);
      if (res.success && res.token) {
        localStorage.setItem('skallp_token', res.token);
        setToken(res.token);
        setUser(res.user);
        return { success: true };
      }
      return { success: false, message: 'Invalid credentials' };
    } catch (err) {
      return { success: false, message: err.message || 'Login failed' };
    }
  };

  const switchPersona = async (personaRole) => {
    setLoading(true);
    const targetPersona = PERSONAS.find(p => p.role === personaRole) || PERSONAS[0];
    const res = await login(targetPersona.email, 'password123');
    setLoading(false);
    return res;
  };

  const logout = () => {
    localStorage.removeItem('skallp_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, switchPersona, personas: PERSONAS }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
