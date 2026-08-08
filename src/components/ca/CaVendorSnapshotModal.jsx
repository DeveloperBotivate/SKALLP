import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { api } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Building, TrendingUp, AlertCircle, History, Clock } from 'lucide-react';

export default function CaVendorSnapshotModal({
  isOpen,
  onClose,
  vendorId,
  vendorName,
  currentBillId
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && vendorId) {
      setLoading(true);
      api.getVendorSnapshot(vendorId, currentBillId)
        .then(res => {
          if (res.success) {
            setData(res);
          }
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [isOpen, vendorId, currentBillId]);

  if (!isOpen) return null;

  const snap = data?.snapshot || {};
  const vendor = data?.vendor || {};

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Vendor Financial Snapshot"
      subtitle={`Financial Exposure & 30-Day Payment Register: ${vendorName || vendor.trade_name || 'Vendor'}`}
      maxWidth="max-w-2xl"
      footer={
        <button onClick={onClose} className="btn-primary text-xs">
          Close Snapshot
        </button>
      }
    >
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-500 font-mono">
          Aggregating real-time vendor ledger and banking entries...
        </div>
      ) : (
        <div className="space-y-4 text-xs">
          
          {/* Vendor Master Card */}
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <span className="text-[10px] text-slate-500 block">Vendor Code</span>
              <span className="font-bold font-mono text-slate-900">{vendor.vendor_code}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block">PAN Number</span>
              <span className="font-bold font-mono text-slate-900">{vendor.pan}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block">GSTIN</span>
              <span className="font-bold font-mono text-slate-900">{vendor.gstin}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block">Category</span>
              <span className="font-semibold text-blue-700">{vendor.vendor_category}</span>
            </div>
          </div>

          {/* 5 Financial Metrics (Requirement 14) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 bg-red-50/70 border border-red-200 rounded-lg">
              <span className="text-[10px] uppercase font-bold text-red-700 block">Total Outstanding</span>
              <span className="text-base font-bold font-mono text-red-950 mt-1 block">
                {formatCurrency(snap.total_outstanding)}
              </span>
              <span className="text-[10px] text-red-600 mt-1 block">Across all branch bills</span>
            </div>

            <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-lg">
              <span className="text-[10px] uppercase font-bold text-blue-700 block">Current Bill Outstanding</span>
              <span className="text-base font-bold font-mono text-blue-950 mt-1 block">
                {formatCurrency(snap.current_bill_outstanding)}
              </span>
              <span className="text-[10px] text-blue-600 mt-1 block">Selected invoice</span>
            </div>

            <div className="p-3 bg-orange-50/70 border border-orange-200 rounded-lg">
              <span className="text-[10px] uppercase font-bold text-orange-700 block">Previous Advances</span>
              <span className="text-base font-bold font-mono text-orange-950 mt-1 block">
                {formatCurrency(snap.previous_advances)}
              </span>
              <span className="text-[10px] text-orange-600 mt-1 block">Proforma advances paid</span>
            </div>

            <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Paid in Last 30 Days</span>
              <span className="text-base font-bold font-mono text-emerald-950 mt-1 block">
                {formatCurrency(snap.payments_last_30_days)}
              </span>
              <span className="text-[10px] text-emerald-600 mt-1 block">Bank disbursements</span>
            </div>

            <div className="p-3 bg-purple-50/70 border border-purple-200 rounded-lg">
              <span className="text-[10px] uppercase font-bold text-purple-700 block">Requested Today</span>
              <span className="text-base font-bold font-mono text-purple-950 mt-1 block">
                {formatCurrency(snap.requested_today)}
              </span>
              <span className="text-[10px] text-purple-600 mt-1 block">Branch submissions</span>
            </div>

            <div className="p-3 bg-slate-100 border border-slate-300 rounded-lg">
              <span className="text-[10px] uppercase font-bold text-slate-700 block">Active Bills</span>
              <span className="text-base font-bold font-mono text-slate-900 mt-1 block">
                {snap.active_bills_count || 0} Bills
              </span>
              <span className="text-[10px] text-slate-500 mt-1 block">Open in system</span>
            </div>
          </div>

          <div className="p-3 bg-amber-50 rounded border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
            <strong>CA Context Guidance:</strong> Reviewing the vendor's total financial exposure ensures cash-flow balance before executing large RTGS disbursements.
          </div>

        </div>
      )}
    </Modal>
  );
}
