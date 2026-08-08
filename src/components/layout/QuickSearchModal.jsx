import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import StatusBadge from '../common/StatusBadge';
import PriorityBadge from '../common/PriorityBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Search, FileText, ArrowRight, ExternalLink } from 'lucide-react';

export default function QuickSearchModal({ isOpen, onClose, bills = [], onSelectBill }) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (isOpen) {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const filtered = q === '' ? bills.slice(0, 8) : bills.filter(b => {
    const vName = (b.vendor_name || '').toLowerCase();
    const invNo = (b.invoice_number || '').toLowerCase();
    const internalId = (b.internal_bill_id || '').toLowerCase();
    const poNo = (b.po_wo_number || '').toLowerCase();
    const desc = (b.material_service_desc || '').toLowerCase();
    const branch = (b.branch_name || '').toLowerCase();
    const project = (b.project_name || '').toLowerCase();
    const utr = (b.last_transaction ? b.last_transaction.utr_reference_number || '' : '').toLowerCase();

    return (
      vName.includes(q) ||
      invNo.includes(q) ||
      internalId.includes(q) ||
      poNo.includes(q) ||
      desc.includes(q) ||
      branch.includes(q) ||
      project.includes(q) ||
      utr.includes(q)
    );
  });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Global Bill & Transaction Search"
      subtitle="Search instantly by Vendor, Invoice No, Internal ID (RAI/26-27/000458), UTR, PO, Branch, or Project"
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        
        {/* Search Input */}
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type Vendor Name, Invoice No (e.g. INV-2026-891), Internal Bill ID, or UTR..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium"
          />
        </div>

        {/* Search Results List */}
        <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No matching bills or transactions found for "{query}".
            </div>
          ) : (
            filtered.map((bill) => (
              <div
                key={bill.id}
                onClick={() => {
                  onSelectBill(bill);
                  onClose();
                }}
                className="py-3 px-2 hover:bg-slate-50 rounded-md cursor-pointer transition-colors flex items-center justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="bill-id-pill">{bill.internal_bill_id}</span>
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {bill.vendor_name}
                    </span>
                    <StatusBadge status={bill.status} size="xs" />
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-1">
                    Invoice: <span className="font-semibold text-slate-800">{bill.invoice_number}</span> ({formatDate(bill.invoice_date)}) • {bill.material_service_desc}
                  </p>

                  <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-400">
                    <span>Branch: <strong className="text-slate-600">{bill.branch_code || bill.branch_name}</strong></span>
                    {bill.po_wo_number && <span>PO: <strong className="text-slate-600">{bill.po_wo_number}</strong></span>}
                    {bill.last_transaction && (
                      <span className="utr-pill text-[10px]">
                        UTR: {bill.last_transaction.utr_reference_number}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <div className="text-xs font-bold text-slate-900 font-mono">
                    {formatCurrency(bill.net_bill_amount || bill.invoice_amount)}
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    Bal: <span className="font-semibold text-amber-700">{formatCurrency(bill.balance_payable)}</span>
                  </div>
                  <button className="text-[11px] font-semibold text-blue-600 hover:underline flex items-center gap-1 ml-auto mt-1">
                    Open <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </Modal>
  );
}
