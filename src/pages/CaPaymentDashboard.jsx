import React, { useState } from 'react';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import { formatCurrency, formatDate } from '../utils/formatters';
import { 
  CreditCard, ShieldCheck, Eye, Search, FileText, ArrowRight, Building
} from 'lucide-react';

export default function CaPaymentDashboard({
  caQueue = {},
  onPay,
  onViewVendorSnapshot,
  onSelectBill
}) {
  const [activeTab, setActiveTab] = useState('PENDING');
  const [searchTerm, setSearchTerm] = useState('');

  const metrics = caQueue.metrics || {};
  const awaitingBills = caQueue.awaitingPayment || [];
  const highPriorityBills = caQueue.highPriority || [];
  const historyTransactions = caQueue.historyTransactions || [];

  let currentList = awaitingBills;
  if (activeTab === 'HIGH_PRIORITY') currentList = highPriorityBills;

  const filteredHistory = historyTransactions.filter(tx => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      (tx.internal_bill_id && tx.internal_bill_id.toLowerCase().includes(q)) ||
      (tx.vendor_name && tx.vendor_name.toLowerCase().includes(q)) ||
      (tx.utr_reference_number && tx.utr_reference_number.toLowerCase().includes(q))
    );
  });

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
              CA Payment Disbursement Portal
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
              Raipur Final Control
            </span>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Verified Awaiting Payment"
          value={metrics.awaiting_count || 0}
          subtitle="Ready for UTR & RTGS Release"
          variant="emerald"
        />
        <StatCard
          title="High Priority Queue"
          value={metrics.high_priority_count || 0}
          subtitle="Urgent / Critical Release"
          variant="red"
        />
        <StatCard
          title="Total Verified Payable"
          value={formatCurrency(metrics.total_value_awaiting || 0)}
          subtitle="Net Disbursement Value"
          variant="blue"
        />
      </div>

      {/* Verified Bills Queue */}
      <div className="bg-white border border-slate-200/80 rounded-lg shadow-sm overflow-hidden space-y-4">
        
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
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-800 text-emerald-400">
                {metrics.awaiting_count || 0}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('HIGH_PRIORITY')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'HIGH_PRIORITY'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>High Priority</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-red-100 text-red-800">
                {metrics.high_priority_count || 0}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('HISTORY')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'HISTORY'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>Disbursement History</span>
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Vendor, UTR, ID..."
              className="w-full pl-8 pr-3 py-1.5 rounded-md border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-auto max-h-[calc(100vh-230px)]">
          {activeTab === 'HISTORY' ? (
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 z-20 bg-slate-50 shadow-sm">
                <tr className="table-header">
                  <th className="py-2.5 px-4 whitespace-nowrap">Internal Bill ID & Branch</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Vendor & Invoice</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Paid Amount</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Payment Date</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">UTR / Ref Number</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Paying Account</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {filteredHistory.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400 font-sans">
                      No payment history found matching your search.
                    </td>
                  </tr>
                ) : (
                  filteredHistory.map((tx) => (
                    <tr key={tx.id} className="table-row">
                      
                      <td className="py-3 px-4 font-sans whitespace-nowrap">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="bill-id-pill">{tx.internal_bill_id}</span>
                        </div>
                        <div className="font-bold text-slate-900 text-xs">{tx.branch_name}</div>
                      </td>

                      <td className="py-3 px-3 font-sans whitespace-nowrap">
                        <div className="font-bold text-slate-800">{tx.vendor_name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">Inv: {tx.invoice_number}</div>
                      </td>

                      <td className="py-3 px-3 text-right font-bold text-emerald-700 whitespace-nowrap">
                        {formatCurrency(tx.payment_amount)}
                      </td>

                      <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                        {formatDate(tx.payment_date || tx.paid_at)}
                      </td>

                      <td className="py-3 px-3 text-slate-900 font-bold whitespace-nowrap">
                        {tx.utr_reference_number}
                        <div className="text-[10px] text-slate-500 font-normal">{tx.payment_mode}</div>
                      </td>

                      <td className="py-3 px-3 font-sans whitespace-nowrap text-slate-600">
                        {tx.paying_bank_account}
                      </td>

                      <td className="py-3 px-4 text-right font-sans whitespace-nowrap">
                        <button
                          onClick={() => onSelectBill({ id: tx.bill_id })}
                          className="btn-secondary text-[11px] py-1 px-2.5"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Bill</span>
                        </button>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 z-20 bg-slate-50 shadow-sm">
                <tr className="table-header">
                  <th className="py-2.5 px-4 whitespace-nowrap">Internal Bill ID & Branch</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Vendor & Invoice</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Verified Payable</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Paid to Date</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Net Balance</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Priority</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400 font-sans">
                      No payment requests found in this view.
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
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800">{b.vendor_name}</span>
                          <button
                            onClick={() => onViewVendorSnapshot(b.vendor_id, b.id)}
                            className="text-[10px] font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200"
                            title="View Vendor Financial Snapshot"
                          >
                            Snapshot
                          </button>
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">Inv: {b.invoice_number}</div>
                      </td>

                      <td className="py-3 px-3 text-right font-bold text-emerald-700 whitespace-nowrap">
                        {formatCurrency(b.verified_amount || b.requested_amount || b.invoice_amount)}
                      </td>

                      <td className="py-3 px-3 text-right text-slate-600 whitespace-nowrap">
                        {formatCurrency(b.paid_amount)}
                      </td>

                      <td className="py-3 px-3 text-right font-bold text-slate-900 whitespace-nowrap">
                        {formatCurrency(b.balance_payable)}
                      </td>

                      <td className="py-3 px-3 font-sans whitespace-nowrap">
                        <PriorityBadge priority={b.priority} />
                      </td>

                      <td className="py-3 px-4 text-right font-sans whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onSelectBill(b)}
                            className="btn-secondary text-[11px] py-1 px-2.5"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                          
                          <button
                            onClick={() => onPay(b)}
                            className="btn-primary text-[11px] py-1 px-2.5 bg-emerald-700 hover:bg-emerald-800 border-transparent text-white"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Disburse & UTR</span>
                          </button>
                        </div>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

      </div>

    </div>
  );
}
