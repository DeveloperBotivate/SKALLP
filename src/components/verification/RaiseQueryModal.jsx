import React, { useState } from 'react';
import Modal from '../common/Modal';
import { api } from '../../services/api';
import { HelpCircle, AlertTriangle } from 'lucide-react';

export default function RaiseQueryModal({
  isOpen,
  onClose,
  bill,
  queryReasons = [],
  onQueryRaised
}) {
  const [queryReasonCode, setQueryReasonCode] = useState('po_missing');
  const [queryText, setQueryText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen || !bill) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!queryText.trim()) {
      setError('Please provide specific query details for the Branch Purchase Officer.');
      return;
    }

    try {
      setLoading(true);
      const res = await api.raiseQuery({
        bill_id: bill.id,
        payment_request_id: bill.latest_payment_request?.id,
        query_reason_code: queryReasonCode,
        query_text: queryText
      });

      if (res.success) {
        onQueryRaised(res.bill);
        onClose();
      } else {
        setError(res.message || 'Failed to raise query');
      }
    } catch (err) {
      setError(err.message || 'Server error raising query');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Raise Verification Query to Branch"
      subtitle={`Bill: ${bill.internal_bill_id} • Location: ${bill.branch_name}`}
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
            className="btn-amber text-xs"
          >
            <HelpCircle className="w-4 h-4" />
            {loading ? 'Sending Query...' : 'Send Query to Branch Office'}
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

        <div>
          <label className="block font-bold text-slate-800 mb-1">
            Query Category / Reason <span className="text-red-500">*</span>
          </label>
          <select
            value={queryReasonCode}
            onChange={(e) => setQueryReasonCode(e.target.value)}
            className="w-full p-2 rounded border border-slate-300 bg-white font-medium"
          >
            {queryReasons.map(r => (
              <option key={r.code} value={r.code}>{r.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-800 mb-1">
            Specific Query Details & Required Documents <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={4}
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="e.g. Delivery challan copy is illegible at gate stamp. Please upload clear scanned copy of the weighbridge slip."
            className="w-full p-2.5 rounded border border-slate-300 font-medium text-slate-900"
          />
          <p className="text-[11px] text-slate-500 mt-1">
            Permanent query history is maintained in the audit trail. The branch officer will receive an instant alert.
          </p>
        </div>
      </form>
    </Modal>
  );
}
