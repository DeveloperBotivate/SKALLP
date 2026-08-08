import React, { useState } from 'react';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import { formatCurrency, formatDate } from '../utils/formatters';
import { 
  CheckCircle2, HelpCircle, XCircle, Eye, AlertTriangle, FileText, Search, RefreshCw
} from 'lucide-react';

export default function HoVerificationDashboard({
  hoQueue = {},
  onVerify,
  onRaiseQuery,
  onReject,
  onSelectBill,
  onRefresh
}) {
  const [activeTab, setActiveTab] = useState('PENDING');
  const [searchTerm, setSearchTerm] = useState('');

  const counts = hoQueue.counts || {};
  const pending = hoQueue.pendingVerification || [];
  const queried = hoQueue.queriesSent || [];
  const verified = hoQueue.verifiedToday || [];

  let currentList = pending;
  if (activeTab === 'QUERIES') currentList = queried;
  if (activeTab === 'VERIFIED') currentList = verified;

  const filtered = currentList.filter(b => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      (b.internal_bill_id && b.internal_bill_id.toLowerCase().includes(q)) ||
      (b.vendor_name && b.vendor_name.toLowerCase().includes(q)) ||
      (b.invoice_number && b.invoice_number.toLowerCase().includes(q)) ||
      (b.branch_name && b.branch_name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-lg border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black text-slate-900 tracking-tight">
              HO Bill Verification Queue
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold border border-amber-200">
              Raipur Head Office
            </span>
          </div>
        </div>

        <button
          onClick={onRefresh}
          className="btn-secondary text-xs py-1.5 px-3 self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Pending Verification"
          value={counts.pending || 0}
          subtitle="Awaiting Document Sign-off"
          variant="amber"
        />
        <StatCard
          title="Queries Raised"
          value={counts.queries || 0}
          subtitle="Pending Branch Reply"
          variant="red"
        />
        <StatCard
          title="Verified for CA"
          value={counts.verified || 0}
          subtitle="Passed Document Audit"
          variant="emerald"
        />
      </div>

      {/* Queue Table Container */}
      <div className="bg-white border border-slate-200/80 rounded-lg shadow-sm overflow-hidden space-y-4">
        
        {/* Navigation Tabs */}
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('PENDING')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'PENDING'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>Pending Queue</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-800 text-amber-400">
                {counts.pending || 0}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('QUERIES')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'QUERIES'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>Queries Active</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-red-100 text-red-800">
                {counts.queries || 0}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('VERIFIED')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'VERIFIED'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>Verified History</span>
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Vendor, Branch, ID..."
              className="w-full pl-8 pr-3 py-1.5 rounded-md border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

        </div>

        {/* Verification Queue Table */}
        <div className="overflow-auto max-h-[calc(100vh-230px)]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 z-20 bg-slate-50 shadow-sm">
              <tr className="table-header">
                <th className="py-2.5 px-4 whitespace-nowrap">Internal Bill ID & Branch</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Vendor & Invoice</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Requested Pay</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Verified Amount</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Priority</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Status</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-sans">
                    No bills in this verification queue.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr key={b.id} className="table-row">
                    
                    <td className="py-3 px-4 font-sans whitespace-nowrap">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="bill-id-pill">{b.internal_bill_id}</span>
                      </div>
                      <div className="font-bold text-slate-900 text-xs">{b.branch_name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{b.project_name}</div>
                    </td>

                    <td className="py-3 px-3 font-sans whitespace-nowrap">
                      <div className="font-bold text-slate-800">{b.vendor_name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">Inv: {b.invoice_number}</div>
                      <div className="text-[10px] text-slate-400 truncate max-w-xs">{b.material_description}</div>
                    </td>

                    <td className="py-3 px-3 text-right font-bold text-slate-900 whitespace-nowrap">
                      {formatCurrency(b.requested_amount || b.invoice_amount)}
                    </td>

                    <td className="py-3 px-3 text-right font-bold text-emerald-700 whitespace-nowrap">
                      {b.verified_amount ? formatCurrency(b.verified_amount) : '—'}
                    </td>

                    <td className="py-3 px-3 font-sans whitespace-nowrap">
                      <PriorityBadge priority={b.priority} />
                    </td>

                    <td className="py-3 px-3 font-sans whitespace-nowrap">
                      <StatusBadge status={b.status} />
                    </td>

                    <td className="py-3 px-4 text-right font-sans whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        
                        <button
                          onClick={() => onSelectBill(b)}
                          className="btn-secondary text-[11px] py-1 px-2.5"
                          title="Inspect attached PO, Challan & Documents"
                        >
                          <Eye className="w-3 h-3 text-slate-500" />
                          <span>Inspect Docs</span>
                        </button>

                        {activeTab === 'PENDING' && (
                          <>
                            <button
                              onClick={() => onVerify(b)}
                              className="btn-emerald text-[11px] py-1 px-2.5"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Verify Amount</span>
                            </button>

                            <button
                              onClick={() => onRaiseQuery(b)}
                              className="btn-amber text-[11px] py-1 px-2.5"
                            >
                              <HelpCircle className="w-3 h-3" />
                              <span>Raise Query</span>
                            </button>
                          </>
                        )}

                      </div>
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
