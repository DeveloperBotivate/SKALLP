import React, { useState } from 'react';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Search, PlusCircle, Eye, Filter, Send } from 'lucide-react';

export default function AllBillsPage({ bills = [], onSelectBill, onOpenCreateBill, onRaisePaymentRequest }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = bills.filter(b => {
    const q = search.toLowerCase();
    const matchesSearch = !search ||
      (b.internal_bill_id && b.internal_bill_id.toLowerCase().includes(q)) ||
      (b.vendor_name && b.vendor_name.toLowerCase().includes(q)) ||
      (b.invoice_number && b.invoice_number.toLowerCase().includes(q)) ||
      (b.branch_name && b.branch_name.toLowerCase().includes(q));

    const matchesStatus = !statusFilter || b.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* Consolidated Header & Filters */}
      <div className="bg-white p-4 rounded-lg border border-slate-200/80 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Title */}
        <div className="flex items-center shrink-0">
          <h1 className="text-xl font-black text-slate-900 tracking-tight whitespace-nowrap">
            Centralized Bill Repository
          </h1>
        </div>

        {/* Filters and Action */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
          <div className="relative flex-1 w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Vendor, Invoice No..."
              className="w-full pl-8 pr-3 py-1.5 rounded-md border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-700 text-xs w-full sm:w-auto font-medium focus:outline-none focus:ring-1 focus:ring-slate-900 shrink-0"
          >
            <option value="">All Statuses</option>
            <option value="bill_received">Bill Received</option>
            <option value="awaiting_ho_verification">Awaiting HO</option>
            <option value="query_raised_by_ho">Query Raised</option>
            <option value="verified_awaiting_payment">Verified (CA)</option>
            <option value="partially_paid">Partially Paid</option>
            <option value="paid_full">Fully Paid</option>
            <option value="advance_paid_final_invoice_pending">Advance Paid</option>
          </select>

          <button
            onClick={onOpenCreateBill}
            className="btn-primary text-[11px] py-1.5 px-3 bg-slate-900 hover:bg-slate-800 whitespace-nowrap w-full sm:w-auto justify-center shrink-0"
          >
            <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>Upload Bill</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="border border-slate-200/80 rounded-lg bg-white overflow-hidden shadow-sm flex flex-col">
        <div className="overflow-auto max-h-[calc(100vh-230px)]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 z-20 bg-slate-50 shadow-sm">
              <tr className="table-header">
                <th className="py-2.5 px-4 whitespace-nowrap">Internal ID & Branch</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Vendor & Invoice</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Original Bill</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Paid to Date</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Balance</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Status</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-sans">
                    No matching bills in repository.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr key={b.id} className="table-row">
                    
                    <td className="py-3 px-4 font-sans whitespace-nowrap">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="bill-id-pill">{b.internal_bill_id}</span>
                        <PriorityBadge priority={b.priority} />
                      </div>
                      <div className="font-bold text-slate-900 text-xs">{b.branch_name}</div>
                    </td>

                    <td className="py-3 px-3 font-sans whitespace-nowrap">
                      <div className="font-bold text-slate-800">{b.vendor_name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">Inv: {b.invoice_number} ({formatDate(b.invoice_date)})</div>
                    </td>

                    <td className="py-3 px-3 text-right font-bold text-slate-900 whitespace-nowrap">
                      {formatCurrency(b.invoice_amount)}
                    </td>

                    <td className="py-3 px-3 text-right text-emerald-700 font-bold whitespace-nowrap">
                      {formatCurrency(b.paid_amount)}
                    </td>

                    <td className="py-3 px-3 text-right font-bold text-slate-900 whitespace-nowrap">
                      {formatCurrency(b.balance_payable)}
                    </td>

                    <td className="py-3 px-3 font-sans whitespace-nowrap">
                      <StatusBadge status={b.status} />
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
                        
                        {b.status === 'bill_received' && onRaisePaymentRequest && (
                          <button
                            onClick={() => onRaisePaymentRequest(b)}
                            className="btn-primary text-[11px] py-1 px-2.5 bg-slate-900 shadow-sm"
                          >
                            <Send className="w-3 h-3" />
                            <span>Request Pay</span>
                          </button>
                        )}

                        {b.status === 'partially_paid' && onRaisePaymentRequest && (
                          <button
                            onClick={() => onRaisePaymentRequest(b)}
                            className="btn-primary text-[11px] py-1 px-2.5 bg-slate-900 shadow-sm"
                          >
                            <Send className="w-3 h-3" />
                            <span>Request Bal</span>
                          </button>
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
