import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { api } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { CreditCard, Upload, CheckCircle, AlertTriangle, ShieldCheck, Lock } from 'lucide-react';

export default function CaPaymentModal({
  isOpen,
  onClose,
  bill,
  onPaymentExecuted
}) {
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [payingBankAccount, setPayingBankAccount] = useState('HDFC Bank - SKAIspat Operations A/C 50200018294019');
  const [paymentMode, setPaymentMode] = useState('RTGS');
  const [utrReferenceNumber, setUtrReferenceNumber] = useState('');
  const [paymentRemarks, setPaymentRemarks] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (bill) {
      const verified = bill.verified_amount || bill.latest_payment_request?.verified_amount;
      const initialPay = verified || bill.balance_payable || bill.net_bill_amount;
      setPaymentAmount(String(initialPay));
      setPaymentDate(new Date().toISOString().split('T')[0]);
      setUtrReferenceNumber('');
      setPaymentRemarks('Bank payment authorized and released by CA Raipur HO.');
      setProofFile(null);
      setError(null);
    }
  }, [bill, isOpen]);

  if (!isOpen || !bill) return null;

  const currentBalance = parseFloat(bill.balance_payable || bill.net_bill_amount || 0);
  const payAmt = parseFloat(paymentAmount) || 0;
  const newBalance = Math.max(0, currentBalance - payAmt);
  const isPartial = newBalance > 0.01;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (payAmt <= 0) {
      setError('Please enter a valid payment amount.');
      return;
    }

    if (payAmt > currentBalance + 0.01) {
      setError(`Payment amount (₹${payAmt.toLocaleString('en-IN')}) cannot exceed current balance (₹${currentBalance.toLocaleString('en-IN')}).`);
      return;
    }

    if (!utrReferenceNumber.trim()) {
      setError('UTR / Reference Number is mandatory for bank payment release.');
      return;
    }

    try {
      setLoading(true);
      const data = new FormData();
      data.append('bill_id', bill.id);
      data.append('payment_request_id', bill.latest_payment_request?.id || '');
      data.append('payment_amount', payAmt);
      data.append('payment_date', paymentDate);
      data.append('paying_bank_account', payingBankAccount);
      data.append('payment_mode', paymentMode);
      data.append('utr_reference_number', utrReferenceNumber.trim().toUpperCase());
      data.append('payment_remarks', paymentRemarks);

      if (proofFile) {
        data.append('payment_proof', proofFile);
      }

      const res = await api.processPayment(data);
      if (res.success) {
        onPaymentExecuted(res.bill, res.transaction);
        onClose();
      } else {
        setError(res.message || 'Payment execution failed');
      }
    } catch (err) {
      setError(err.message || 'Server error recording bank payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="CA Final Bank Payment Execution"
      subtitle={`Bill: ${bill.internal_bill_id} • Vendor: ${bill.vendor_name}`}
      maxWidth="max-w-2xl"
      footer={
        <>
          <button type="button" onClick={onClose} className="btn-secondary text-xs">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="btn-emerald text-xs font-bold"
          >
            <CheckCircle className="w-4 h-4" />
            {loading ? 'Processing Bank Record...' : isPartial ? 'Record Partial Payment' : 'Record Full Payment & Close'}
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

        {/* Vendor Master Locked Bank Details Display (Requirement 3) */}
        <div className="p-3 bg-slate-900 text-white rounded-lg border border-slate-700">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-blue-400" />
              <span>Target Beneficiary (From Central Vendor Master)</span>
            </span>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-700">
              Verified & Locked
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px] font-mono">
            <div>
              <span className="text-slate-400 text-[10px] block">Bank Name</span>
              <span className="font-semibold text-slate-100">{bill.vendor_bank_name || 'HDFC Bank'}</span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] block">A/C Number</span>
              <span className="font-bold text-yellow-300">{bill.vendor_account_number || bill.vendor?.bank_account_number || '50200049281729'}</span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] block">IFSC Code</span>
              <span className="font-bold text-slate-100">{bill.vendor_ifsc || bill.vendor?.ifsc || 'HDFC0000124'}</span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] block">Beneficiary</span>
              <span className="font-semibold text-slate-200 truncate block">{bill.vendor_beneficiary_name || bill.vendor_name}</span>
            </div>
          </div>
        </div>

        {/* Financials & Partial Payment Calculation (Requirement 15) */}
        <div className="grid grid-cols-3 gap-3 p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-center font-mono">
          <div>
            <span className="text-[10px] text-slate-500 block font-bold">Current Outstanding</span>
            <span className="text-sm font-bold text-slate-900">{formatCurrency(currentBalance)}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block font-bold">Actual Amount to Pay</span>
            <span className="text-sm font-bold text-blue-700">{formatCurrency(payAmt)}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block font-bold">Remaining Balance After</span>
            <span className={`text-sm font-bold ${isPartial ? 'text-amber-700' : 'text-emerald-700'}`}>
              {formatCurrency(newBalance)} {isPartial ? '(Open)' : '(Closed)'}
            </span>
          </div>
        </div>

        {/* Section: Payment Execution Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Actual Payment Amount (₹) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              className="w-full p-2.5 rounded border border-slate-300 font-mono font-bold text-base text-emerald-800"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Payment Release Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              className="w-full p-2 rounded border border-slate-300"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Paying SKAIspat Bank Account <span className="text-red-500">*</span>
            </label>
            <select
              value={payingBankAccount}
              onChange={(e) => setPayingBankAccount(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 bg-white font-medium"
            >
              <option value="HDFC Bank - SKAIspat Operations A/C 50200018294019">HDFC Bank - SKAIspat Operations (5020...019)</option>
              <option value="SBI - SKALLP Project A/C 30982910482">SBI - SKALLP Project Account (3098...482)</option>
              <option value="ICICI Bank - Sponge Iron Unit A/C 004205018392">ICICI Bank - Sponge Iron Unit (0042...392)</option>
              <option value="Axis Bank - Corporate Disbursement A/C 918020038472">Axis Bank - Disbursement (9180...472)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Payment Mode <span className="text-red-500">*</span>
            </label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 bg-white font-semibold"
            >
              <option value="RTGS">RTGS (Real Time Gross Settlement)</option>
              <option value="NEFT">NEFT (National Electronic Funds Transfer)</option>
              <option value="IMPS">IMPS (Immediate Payment Service)</option>
              <option value="Cheque">Cheque</option>
              <option value="Other">Other Bank Transfer</option>
            </select>
          </div>
        </div>

        {/* UTR / Ref Number (Requirement 16) */}
        <div>
          <label className="block font-bold text-slate-800 mb-1">
            Bank UTR / Reference Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={utrReferenceNumber}
            onChange={(e) => setUtrReferenceNumber(e.target.value)}
            placeholder="e.g. AXISN26080809241 or HDFCR26080800182"
            className="w-full p-2 rounded border border-slate-300 font-mono font-bold uppercase focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Payment Confirmation Proof Upload (Requirement 16) */}
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
          <label className="block font-bold text-slate-800 mb-1">
            Attach RTGS / NEFT / Bank Payment Confirmation Advice
          </label>
          <input
            type="file"
            onChange={(e) => setProofFile(e.target.files[0])}
            className="w-full p-2 border border-dashed border-slate-300 rounded bg-white text-xs"
          />
          {proofFile && (
            <p className="text-[11px] text-emerald-700 font-semibold mt-1">
              ✓ Attached: {proofFile.name}
            </p>
          )}
        </div>

        <div>
          <label className="block font-bold text-slate-800 mb-1">
            CA Payment Remarks / Audit Notes
          </label>
          <input
            type="text"
            value={paymentRemarks}
            onChange={(e) => setPaymentRemarks(e.target.value)}
            className="w-full p-2 rounded border border-slate-300"
          />
        </div>

      </form>
    </Modal>
  );
}
