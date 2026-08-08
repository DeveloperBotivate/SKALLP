import React, { useState } from 'react';
import Modal from '../common/Modal';
import { api } from '../../services/api';
import { FileCheck, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function ProformaLinkModal({
  isOpen,
  onClose,
  bill,
  onLinked
}) {
  const [finalInvoiceNumber, setFinalInvoiceNumber] = useState('');
  const [finalInvoiceDate, setFinalInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [finalInvoiceAmount, setFinalInvoiceAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen || !bill) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!finalInvoiceNumber || !finalInvoiceDate) {
      setError('Please provide the Final Tax Invoice Number and Invoice Date.');
      return;
    }

    try {
      setLoading(true);
      const res = await api.linkFinalInvoice({
        proforma_bill_id: bill.id,
        final_invoice_number: finalInvoiceNumber.trim(),
        final_invoice_date: finalInvoiceDate,
        final_invoice_amount: finalInvoiceAmount || bill.invoice_amount
      });

      if (res.success) {
        onLinked(res.bill);
        onClose();
      } else {
        setError(res.message || 'Failed to link final invoice');
      }
    } catch (err) {
      setError(err.message || 'Server error linking final invoice');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Link Final Tax Invoice to Proforma Advance"
      subtitle={`Proforma Bill: ${bill.internal_bill_id} • Vendor: ${bill.vendor_name}`}
      maxWidth="max-w-md"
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
            <CheckCircle2 className="w-4 h-4" />
            {loading ? 'Reconciling Advance...' : 'Reconcile & Close Advance'}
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

        <div className="p-3 bg-orange-50 rounded border border-orange-200 text-orange-950 leading-relaxed">
          <strong>Advance Reconciliation Rule:</strong> Once the vendor executes the work or delivers goods, upload the official Tax Invoice to clear the proforma advance and prevent unreconciled liabilities.
        </div>

        <div>
          <label className="block font-bold text-slate-800 mb-1">
            Final Tax Invoice Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={finalInvoiceNumber}
            onChange={(e) => setFinalInvoiceNumber(e.target.value)}
            placeholder="e.g. TAX-INV-2026-990"
            className="w-full p-2 rounded border border-slate-300 font-mono font-bold uppercase"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-800 mb-1">
            Final Invoice Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={finalInvoiceDate}
            onChange={(e) => setFinalInvoiceDate(e.target.value)}
            className="w-full p-2 rounded border border-slate-300"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-800 mb-1">
            Final Net Invoice Amount (₹)
          </label>
          <input
            type="number"
            value={finalInvoiceAmount}
            onChange={(e) => setFinalInvoiceAmount(e.target.value)}
            placeholder={String(bill.net_bill_amount || bill.invoice_amount)}
            className="w-full p-2 rounded border border-slate-300 font-mono"
          />
        </div>
      </form>
    </Modal>
  );
}
