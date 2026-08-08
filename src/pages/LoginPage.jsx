import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Building2, Shield, CreditCard, Layers, ArrowRight, Lock, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const { login, switchPersona, personas } = useAuth();
  const [email, setEmail] = useState('purchase.raigarh@skallp.in');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleManualLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await login(email, password);
    if (!res.success) {
      setError(res.message || 'Invalid credentials');
    }
    setLoading(false);
  };

  const handleQuickLogin = async (userEmail) => {
    setEmail(userEmail);
    setPassword('password123');
    setError(null);
    setLoading(true);
    const res = await login(userEmail, 'password123');
    if (!res.success) {
      setError(res.message || 'Invalid credentials');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-6 sm:px-6 lg:px-8 text-slate-900 relative overflow-hidden">
      
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl pointer-events-none"></div>

      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 font-black text-2xl text-white shadow-lg shadow-blue-500/30 mb-3 transform transition-transform hover:scale-105">
          SKA
        </div>
        <h2 className="text-2xl font-black tracking-tight text-slate-900 mb-3">
          SKALLP Centralized Payment Module
        </h2>
      </div>

      <div className="mt-4 sm:mx-auto sm:w-full sm:max-w-2xl px-4 relative z-10">
        
        {/* Standard Credentials Card */}
        <div className="bg-white border border-slate-200 py-6 px-6 shadow-xl rounded-2xl sm:px-10 mb-6">
          <form onSubmit={handleManualLogin} className="space-y-4 text-sm">
            {error && (
              <div className="p-2.5 bg-red-50 border border-red-200 text-red-600 rounded-lg flex items-center space-x-2">
                <span className="font-semibold text-sm">{error}</span>
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Official Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="purchase.raigarh@skallp.in"
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-slate-400 shadow-sm"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-sm"
              />
              <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                <Lock className="w-3 h-3" /> Default test password: <code className="bg-slate-100 px-1 py-0.5 rounded text-blue-600 font-bold border border-slate-200">password123</code>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 flex justify-center items-center font-bold text-white rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30 transform transition-all active:scale-[0.98] focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              {loading ? 'Authenticating...' : 'Sign In to Payment Portal'}
            </button>
          </form>
        </div>

        {/* 1-Click Role Quick Login Cards */}
        <div className="mb-2">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px bg-slate-200 flex-1"></div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
              Quick Demo Logins
            </p>
            <div className="h-px bg-slate-200 flex-1"></div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap justify-center gap-3">
            {personas.map((p) => (
              <button
                key={p.email}
                type="button"
                onClick={() => handleQuickLogin(p.email)}
                className="flex-1 w-full sm:w-auto py-2 px-3 rounded-xl bg-white border border-slate-200 shadow-lg hover:border-blue-400 hover:shadow-xl hover:shadow-blue-500/20 text-left transition-all duration-300 transform hover:-translate-y-1 group flex flex-col items-center justify-center text-center gap-1"
              >
                <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{p.name}</h4>
                <span className={`inline-block text-[9px] tracking-wider font-bold px-1.5 py-0.5 rounded shadow-sm text-white ${p.badgeClass}`}>
                  {p.role.replace(/_/g, ' ').toUpperCase()}
                </span>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Footer */}
      <div className="absolute bottom-4 left-0 w-full text-center text-xs text-slate-500 font-medium z-10">
        Powered By <span className="text-blue-400 font-bold tracking-wide">Botivate</span>
      </div>

    </div>
  );
}
