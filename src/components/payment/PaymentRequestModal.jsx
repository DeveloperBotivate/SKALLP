import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { api } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { CreditCard, AlertTriangle, Clock, Flame, ShieldAlert } from 'lucide-react';

export default function PaymentRequestModal({
  isOpen,
  onClose,
  bill,
  onRequestSubmitted
}) {
  const [requestedAmount, setRequestedAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [priority, setPriority] = useState('normal');
  const [reasonRemarks, setReasonRemarks] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (bill) {
      const bal = parseFloat(bill.balance_payable || bill.net_bill_amount || bill.invoice_amount || 0);
      setRequestedAmount(bal > 0 ? String(bal) : '');
      setPaymentDate(bill.due_date || new Date().toISOString().split('T')[0]);
      setPriority('normal');
      setReasonRemarks('');
      setError(null);
    }
  }, [bill, isOpen]);

  if (!isOpen || !bill) return null;

  const totalBill = parseFloat(bill.net_bill_amount || bill.invoice_amount || 0);
  const totalPaid = parseFloat(bill.total_paid_amount || 0);
  const balance = parseFloat(bill.balance_payable || totalBill);
  const reqAmt = parseFloat(requestedAmount) || 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (reqAmt <= 0) {
      setError('Please enter a valid requested payment amount.');
      return;
    }

    if (reqAmt > balance + 0.01) {
      setError(`Requested amount (₹${reqAmt.toLocaleString('en-IN')}) cannot exceed remaining balance payable (₹${balance.toLocaleString('en-IN')}).`);
      return;
    }

    try {
      setLoading(true);
      const res = await api.raisePaymentRequest({
        bill_id: bill.id,
        requested_amount: reqAmt,
        required_payment_date: paymentDate,
        priority,
        reason_remarks: reasonRemarks || 'Payment requested by branch office'
      });

      if (res.success) {
        onRequestSubmitted(res.bill);
        onClose();
      } else {
        setError(res.message || 'Failed to submit payment request');
      }
    } catch (err) {
      setError(err.message || 'Server error submitting payment request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Raise Payment Request to Raipur HO"
      subtitle={`Bill: ${bill.internal_bill_id} • Vendor: ${bill.vendor_name}`}
      maxWidth="max-w-xl"
      footer={
        <>
          <button type="button" onClick={onClose} className="btn-secondary text-xs">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="btn-primary text-xs"
          >
            {loading ? 'Submitting to HO...' : 'Submit Payment Request'}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        
        {error && (
          <div className="p-3 rounded bg-red-50 text-red-700 border border-red-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="font-semibold">{error}</p>
          </div>
        )}

        {/* Bill Financial Summary Box (Requirement 7) */}
        <div className="grid grid-cols-3 gap-3 p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-center font-mono">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Original Bill</span>
            <span className="text-sm font-bold text-slate-900">{formatCurrency(totalBill)}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Previous Payments</span>
            <span className="text-sm font-bold text-emerald-700">{formatCurrency(totalPaid)}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Balance Payable</span>
            <span className="text-sm font-bold text-amber-700">{formatCurrency(balance)}</span>
          </div>
        </div>

        {/* Amount Requested */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="font-bold text-slate-800">
              Amount Requested for Payment (₹) <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={() => setRequestedAmount(String(balance))}
              className="text-[11px] font-semibold text-blue-600 hover:underline"
            >
              Set Full Balance (₹{balance.toLocaleString('en-IN')})
            </button>
          </div>
          <input
            type="number"
            value={requestedAmount}
            max={balance}
            onChange={(e) => setRequestedAmount(e.target.value)}
            placeholder="e.g. 500000"
            className="w-full p-2.5 rounded border border-slate-300 font-mono font-bold text-base text-slate-900 focus:ring-2 focus:ring-blue-500"
          />
          {reqAmt > balance && (
            <p className="text-[11px] text-red-600 font-semibold mt-1">
              Warning: Cannot request more than the remaining bill balance.
            </p>
          )}
        </div>

        {/* Required Date & Priority */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Required Payment Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 font-medium"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Payment Priority <span className="text-red-500">*</span>
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 font-semibold bg-white"
            >
              <option value="normal">Normal Priority</option>
              <option value="urgent">Urgent Priority</option>
              <option value="critical">Critical (Shutdown / Legal / Site Stoppage)</option>
            </select>
          </div>
        </div>

        {/* Reason / Remarks */}
        <div>
          <label className="block font-bold text-slate-800 mb-1">
            Reason / Branch Remarks
          </label>
          <textarea
            rows={2}
            value={reasonRemarks}
            onChange={(e) => setReasonRemarks(e.target.value)}
            placeholder="e.g. Material delivered and verified at plant site. Urgent release for continuous supply."
            className="w-full p-2 rounded border border-slate-300"
          />
        </div>

      </form>
    </Modal>
  );
}
