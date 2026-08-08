import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { api } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { CheckSquare, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function HoVerificationModal({
  isOpen,
  onClose,
  bill,
  onVerified
}) {
  const [verifiedAmount, setVerifiedAmount] = useState('');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (bill) {
      const latestPR = bill.latest_payment_request;
      const initialAmt = latestPR ? latestPR.requested_amount : (bill.balance_payable || bill.net_bill_amount);
      setVerifiedAmount(String(initialAmt));
      setVerificationNotes('Supporting documents verified with Purchase Order and Delivery Challan. Approved for payment release.');
      setError(null);
    }
  }, [bill, isOpen]);

  if (!isOpen || !bill) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const val = parseFloat(verifiedAmount);
    if (!val || val <= 0) {
      setError('Please enter a valid verified payable amount.');
      return;
    }

    try {
      setLoading(true);
      const res = await api.verifyRequest({
        bill_id: bill.id,
        payment_request_id: bill.latest_payment_request?.id,
        verified_amount: val,
        verification_notes: verificationNotes
      });

      if (res.success) {
        onVerified(res.bill);
        onClose();
      } else {
        setError(res.message || 'Verification failed');
      }
    } catch (err) {
      setError(err.message || 'Server error during verification');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Verify Documents & Payable Amount"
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
            className="btn-emerald text-xs"
          >
            <ShieldCheck className="w-4 h-4" />
            {loading ? 'Forwarding...' : 'Approve & Forward to CA'}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {error && (
          <div className="p-3 rounded bg-red-50 text-red-700 border border-red-200">
            {error}
          </div>
        )}

        <div className="p-3 bg-slate-50 rounded border border-slate-200 grid grid-cols-2 gap-3 font-mono">
          <div>
            <span className="text-[10px] text-slate-500 block">Total Bill Amount</span>
            <span className="font-bold text-slate-900">{formatCurrency(bill.net_bill_amount || bill.invoice_amount)}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block">Branch Requested Amount</span>
            <span className="font-bold text-blue-700">{formatCurrency(bill.requested_amount || bill.latest_payment_request?.requested_amount)}</span>
          </div>
        </div>

        <div>
          <label className="block font-bold text-slate-800 mb-1">
            Confirmed Verified Payable Amount (₹) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            value={verifiedAmount}
            onChange={(e) => setVerifiedAmount(e.target.value)}
            className="w-full p-2.5 rounded border border-slate-300 font-mono font-bold text-base text-emerald-800 focus:ring-2 focus:ring-emerald-500"
          />
          <p className="text-[11px] text-slate-500 mt-1">
            This verified payable amount will appear in the CA final payment dashboard.
          </p>
        </div>

        <div>
          <label className="block font-bold text-slate-800 mb-1">
            Verification Sign-off Notes
          </label>
          <textarea
            rows={3}
            value={verificationNotes}
            onChange={(e) => setVerificationNotes(e.target.value)}
            className="w-full p-2 rounded border border-slate-300"
          />
        </div>
      </form>
    </Modal>
  );
}
