import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, FileText, CheckSquare, CreditCard, 
  Building, History, Shield, PlusCircle, MapPin
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, onOpenCreateBill, counts = {} }) {
  const { user } = useAuth();

  const isPurchaseOfficer = user?.role === 'purchase_officer';
  const isHoVerifier = user?.role === 'ho_verifier';
  const isCa = user?.role === 'ca';
  const isAdmin = user?.role === 'admin';

  return (
    <aside className="w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-3.5rem)] p-4 flex flex-col justify-between hidden md:flex shrink-0">
      <div className="space-y-5">
        
        {/* Quick Action Button (PO Role) */}
        {(isPurchaseOfficer || isAdmin) && (
          <button
            onClick={onOpenCreateBill}
            className="w-full btn-primary py-2 px-3 text-xs justify-center font-semibold bg-slate-900 hover:bg-slate-800 shadow-sm"
          >
            <PlusCircle className="w-4 h-4 text-emerald-400" />
            <span>Upload Bill / Invoice</span>
          </button>
        )}

        {/* User Scope Badge */}
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Current Scope</div>
          <div className="font-bold text-xs text-slate-900 truncate mt-0.5">{user?.name}</div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-1">
            <MapPin className="w-3 h-3 text-blue-600 shrink-0" />
            <span className="truncate">{user?.branch_name}</span>
          </div>
        </div>

        {/* Primary Navigation Menu */}
        <nav className="space-y-1">
          <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Navigation Menu
          </div>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'dashboard'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <LayoutDashboard className="w-4 h-4" />
              <span>My Dashboard</span>
            </span>
          </button>

          <button
            onClick={() => setActiveTab('all_bills')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'all_bills'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <FileText className="w-4 h-4" />
              <span>All Bills Repository</span>
            </span>
            {counts.total_bills > 0 && (
              <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full ${
                activeTab === 'all_bills' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
              }`}>
                {counts.total_bills}
              </span>
            )}
          </button>

          {(isHoVerifier || isAdmin) && (
            <button
              onClick={() => setActiveTab('ho_verification')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'ho_verification'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <CheckSquare className="w-4 h-4 text-amber-500" />
                <span>HO Verification</span>
              </span>
              {counts.pending_requests > 0 && (
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800">
                  {counts.pending_requests}
                </span>
              )}
            </button>
          )}

          {(isCa || isAdmin) && (
            <button
              onClick={() => setActiveTab('ca_payments')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'ca_payments'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <CreditCard className="w-4 h-4 text-emerald-500" />
                <span>CA Payment Portal</span>
              </span>
              {counts.awaiting_payment > 0 && (
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                  {counts.awaiting_payment}
                </span>
              )}
            </button>
          )}

          <button
            onClick={() => setActiveTab('vendor_master')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'vendor_master'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Building className="w-4 h-4" />
              <span>Central Vendor Master</span>
            </span>
          </button>

          <button
            onClick={() => setActiveTab('audit_logs')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'audit_logs'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <History className="w-4 h-4" />
              <span>Immutable Audit Trail</span>
            </span>
          </button>

          {isAdmin && (
            <button
              onClick={() => setActiveTab('admin_masters')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'admin_masters'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Shield className="w-4 h-4 text-purple-500" />
                <span>Admin Settings</span>
              </span>
            </button>
          )}

        </nav>
      </div>

      {/* Footer Info */}
      <div className="pt-4 border-t border-slate-100 text-[10px] text-slate-400 space-y-1">
        <div className="font-semibold text-slate-500">Central Controls</div>
        <div>Bank details locked from branches</div>
        <div>Duplicate invoices auto-detected</div>
      </div>

    </aside>
  );
}
