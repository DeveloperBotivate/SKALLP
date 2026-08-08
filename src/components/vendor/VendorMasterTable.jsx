import React, { useState } from 'react';
import { formatCurrency } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import { Building, Lock, CheckCircle2, AlertTriangle, Search, PlusCircle, Edit3, ShieldCheck } from 'lucide-react';

export default function VendorMasterTable({
  vendors = [],
  onEditVendor,
  onAuthorizeBank,
  onOpenCreate
}) {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const isAdmin = user && user.role === 'admin';

  const filtered = vendors.filter(v => {
    const q = search.toLowerCase();
    const matchesSearch = !search ||
      v.legal_name.toLowerCase().includes(q) ||
      (v.trade_name && v.trade_name.toLowerCase().includes(q)) ||
      v.vendor_code.toLowerCase().includes(q) ||
      v.pan.toLowerCase().includes(q) ||
      v.gstin.toLowerCase().includes(q);

    const matchesCategory = !categoryFilter || v.vendor_category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-4">
      
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 w-full sm:w-auto flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Vendor Name, Code, PAN, GSTIN..."
              className="w-full pl-9 pr-3 py-1.5 rounded border border-slate-300 text-xs focus:ring-1 focus:ring-blue-500 font-medium"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="p-1.5 rounded border border-slate-300 bg-white text-xs text-slate-700"
          >
            <option value="">All Categories</option>
            <option value="Raw Material">Raw Material</option>
            <option value="Consumables">Consumables</option>
            <option value="Contractor / Civil">Contractor / Civil</option>
            <option value="Transport / Logistics">Transport / Logistics</option>
            <option value="Machinery & Spares">Machinery & Spares</option>
          </select>
        </div>

        {(isAdmin || user?.role === 'ho_verifier') && (
          <button
            onClick={onOpenCreate}
            className="btn-primary text-xs w-full sm:w-auto"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add New Vendor to Master</span>
          </button>
        )}
      </div>

      {/* Vendor Table */}
      <div className="border border-slate-200 rounded-lg bg-white overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="table-header">
                <th className="py-3 px-4">Vendor Details</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Tax Identifiers</th>
                <th className="py-3 px-3">Bank Details (Locked)</th>
                <th className="py-3 px-3">Total Outstanding</th>
                <th className="py-3 px-3">Bank Auth Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No vendors found in master repository.
                  </td>
                </tr>
              ) : (
                filtered.map((v) => (
                  <tr key={v.id} className="table-row">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{v.trade_name || v.legal_name}</div>
                      <div className="text-[11px] text-slate-500">{v.legal_name} • <span className="font-mono font-semibold">{v.vendor_code}</span></div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{v.contact_person} • {v.mobile}</div>
                    </td>

                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 text-[10px] font-semibold">
                        {v.vendor_category}
                      </span>
                    </td>

                    <td className="py-3 px-3 font-mono text-[11px]">
                      <div>PAN: <strong className="text-slate-800">{v.pan}</strong></div>
                      <div>GST: <strong className="text-slate-800">{v.gstin}</strong></div>
                      <div className="text-[10px] text-slate-400 uppercase font-sans font-semibold">MSME: {v.msme_status}</div>
                    </td>

                    <td className="py-3 px-3 font-mono text-[11px]">
                      <div className="font-semibold text-slate-900">{v.bank_name}</div>
                      <div>A/C: <span className="font-bold text-blue-900">{v.bank_account_number}</span></div>
                      <div>IFSC: <span className="font-bold text-slate-700">{v.ifsc}</span></div>
                    </td>

                    <td className="py-3 px-3 font-mono">
                      <span className="font-bold text-slate-900 text-xs">
                        {formatCurrency(v.total_outstanding)}
                      </span>
                      {v.previous_advances > 0 && (
                        <div className="text-[10px] text-orange-700 font-sans">
                          Adv: {formatCurrency(v.previous_advances)}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      {v.bank_details_authorized ? (
                        <span className="status-pill bg-emerald-50 text-emerald-800 border-emerald-200 text-[10px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                          <span>Admin Authorized</span>
                        </span>
                      ) : (
                        <span className="status-pill bg-amber-50 text-amber-800 border-amber-300 text-[10px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                          <span>Approval Req</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      {isAdmin && !v.bank_details_authorized && (
                        <button
                          onClick={() => onAuthorizeBank(v.id)}
                          className="btn-emerald text-[11px] py-1 px-2.5"
                          title="Authorize Bank Account Details"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Authorize
                        </button>
                      )}

                      {(isAdmin || user?.role === 'ho_verifier') && (
                        <button
                          onClick={() => onEditVendor(v)}
                          className="btn-secondary text-[11px] py-1 px-2.5"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
