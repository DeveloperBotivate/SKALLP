import React, { useState } from 'react';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import { formatCurrency, formatDate } from '../utils/formatters';
import { 
  PlusCircle, Search, Filter, AlertTriangle, CheckCircle2, 
  Send, HelpCircle, ArrowRight, Eye, RefreshCw
} from 'lucide-react';

export default function PurchaseOfficerDashboard({
  bills = [],
  dashboardSummary = {},
  onOpenCreateBill,
  onSelectBill,
  onRaisePaymentRequest,
  onReplyQuery,
  onLinkFinalInvoice
}) {
  const [filterTab, setFilterTab] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const metrics = dashboardSummary.counts || {};

  // Filter bills
  const filteredBills = bills.filter(b => {
    const matchesSearch = !searchTerm || 
      (b.internal_bill_id && b.internal_bill_id.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (b.vendor_name && b.vendor_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (b.invoice_number && b.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;

    if (filterTab === 'BILL_RECEIVED') return b.status === 'bill_received';
    if (filterTab === 'AWAITING_HO') return b.status === 'awaiting_ho_verification' || b.status === 'resubmitted_awaiting_ho';
    if (filterTab === 'QUERY_RAISED') return b.status === 'query_raised_by_ho';
    if (filterTab === 'VERIFIED') return b.status === 'verified_awaiting_payment';
    if (filterTab === 'PARTIALLY_PAID') return b.status === 'partially_paid';
    if (filterTab === 'ADVANCE_PENDING') return b.status === 'advance_paid_final_invoice_pending';

    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-lg border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black text-slate-900 tracking-tight">
              Branch Purchase Officer Portal
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 text-blue-800 font-bold border border-blue-200">
              Branch Scope
            </span>
          </div>
        </div>

        <button
          onClick={onOpenCreateBill}
          className="btn-primary text-xs py-2 px-3.5 bg-slate-900 hover:bg-slate-800 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4 text-emerald-400" />
          <span>Upload Bill / Register Invoice</span>
        </button>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          title="Total Bills"
          value={metrics.total_bills || 0}
          subtitle="Registered in Branch"
          variant="default"
        />
        <StatCard
          title="Bill Received"
          value={metrics.bill_received_only || 0}
          subtitle="Payment not requested"
          variant="amber"
        />
        <StatCard
          title="Query Raised"
          value={metrics.query_raised || 0}
          subtitle="Action Req by Branch"
          variant="red"
        />
        <StatCard
          title="Awaiting HO"
          value={metrics.pending_requests || 0}
          subtitle="Verification Queue"
          variant="blue"
        />
        <StatCard
          title="Partially Paid"
          value={metrics.partially_paid || 0}
          subtitle="Balance Pending"
          variant="purple"
        />
        <StatCard
          title="Advance Pending"
          value={metrics.advance_pending || 0}
          subtitle="Final Invoice Req"
          variant="emerald"
        />
      </div>

      {/* Query Alert Notice */}
      {metrics.query_raised > 0 && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            <div>
              <span className="font-bold text-xs text-red-900">
                {metrics.query_raised} Query Back Action Required
              </span>
              <span className="text-[11px] text-red-700 block sm:inline sm:ml-2">
                HO returned bills requesting missing documents or details
              </span>
            </div>
          </div>
          <button
            onClick={() => setFilterTab('QUERY_RAISED')}
            className="text-xs font-bold text-red-700 hover:text-red-900 underline shrink-0"
          >
            Filter Queries
          </button>
        </div>
      )}

      {/* Main Table Section */}
      <div className="bg-white border border-slate-200/80 rounded-lg shadow-sm overflow-hidden space-y-4">
        
        {/* Filter Tabs & Search Bar */}
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row items-center justify-between gap-3">
          
          {/* Status Pills Filter */}
          <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none text-xs">
            {[
              { id: 'ALL', label: 'All Branch Bills' },
              { id: 'BILL_RECEIVED', label: 'Bill Received' },
              { id: 'AWAITING_HO', label: 'Awaiting HO' },
              { id: 'QUERY_RAISED', label: 'Queries Raised' },
              { id: 'VERIFIED', label: 'Verified' },
              { id: 'PARTIALLY_PAID', label: 'Partially Paid' },
              { id: 'ADVANCE_PENDING', label: 'Advance Pending' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterTab(tab.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                  filterTab === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Vendor, Bill ID..."
              className="w-full pl-8 pr-3 py-1.5 rounded-md border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

        </div>

        {/* Bills Table */}
        <div className="overflow-auto max-h-[calc(100vh-230px)]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 z-20 bg-slate-50 shadow-sm">
              <tr className="table-header">
                <th className="py-2.5 px-4 whitespace-nowrap">Internal Bill ID & Vendor</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Invoice Details</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Original Bill</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Requested</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Paid to Date</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Balance</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Status</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {filteredBills.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-sans">
                    No matching bills found in system.
                  </td>
                </tr>
              ) : (
                filteredBills.map((b) => (
                  <tr key={b.id} className="table-row">
                    
                    {/* Bill ID & Vendor */}
                    <td className="py-3 px-4 font-sans whitespace-nowrap">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="bill-id-pill">{b.internal_bill_id}</span>
                        <PriorityBadge priority={b.priority} />
                      </div>
                      <div className="font-bold text-slate-900 text-xs">{b.vendor_name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">PO: {b.purchase_order_number || 'N/A'}</div>
                    </td>

                    {/* Invoice No & Date */}
                    <td className="py-3 px-3 font-sans whitespace-nowrap">
                      <div className="font-bold text-slate-800">{b.invoice_number}</div>
                      <div className="text-[10px] text-slate-500">{formatDate(b.invoice_date)}</div>
                      <div className="text-[10px] text-slate-400 truncate max-w-xs">{b.material_description}</div>
                    </td>

                    {/* Amounts */}
                    <td className="py-3 px-3 text-right font-bold text-slate-900 whitespace-nowrap">
                      {formatCurrency(b.invoice_amount)}
                    </td>

                    <td className="py-3 px-3 text-right text-slate-700 whitespace-nowrap">
                      {b.requested_amount ? formatCurrency(b.requested_amount) : '—'}
                    </td>

                    <td className="py-3 px-3 text-right text-emerald-700 font-bold whitespace-nowrap">
                      {formatCurrency(b.paid_amount)}
                    </td>

                    <td className="py-3 px-3 text-right font-bold text-slate-900 whitespace-nowrap">
                      {formatCurrency(b.balance_payable)}
                    </td>

                    {/* Status Pill */}
                    <td className="py-3 px-3 font-sans whitespace-nowrap">
                      <StatusBadge status={b.status} />
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right font-sans whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        
                        {b.status === 'bill_received' && (
                          <button
                            onClick={() => onRaisePaymentRequest(b)}
                            className="btn-primary text-[11px] py-1 px-2.5 bg-slate-900"
                          >
                            <Send className="w-3 h-3 text-blue-400" />
                            <span>Request Pay</span>
                          </button>
                        )}

                        {b.status === 'query_raised_by_ho' && (
                          <button
                            onClick={() => onReplyQuery(b)}
                            className="btn-red text-[11px] py-1 px-2.5 animate-pulse"
                          >
                            <HelpCircle className="w-3 h-3" />
                            <span>Reply Query</span>
                          </button>
                        )}

                        {b.status === 'advance_paid_final_invoice_pending' && (
                          <button
                            onClick={() => onLinkFinalInvoice(b)}
                            className="btn-emerald text-[11px] py-1 px-2.5"
                          >
                            <span>Link Tax Invoice</span>
                          </button>
                        )}

                        <button
                          onClick={() => onSelectBill(b)}
                          className="p-1 rounded text-slate-400 hover:text-slate-900 hover:bg-slate-100"
                          title="View Full Lifecycle Drawer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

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
