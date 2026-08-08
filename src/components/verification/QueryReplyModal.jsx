import React, { useState } from 'react';
import Modal from '../common/Modal';
import { api } from '../../services/api';
import { Upload, Paperclip, Send } from 'lucide-react';

export default function QueryReplyModal({
  isOpen,
  onClose,
  bill,
  onReplied
}) {
  const [replyText, setReplyText] = useState('');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen || !bill) return null;

  const openQuery = bill.open_query || (bill.queries || []).find(q => q.status === 'open');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!replyText.trim()) {
      setError('Please provide reply comments for the HO verification team.');
      return;
    }

    try {
      setLoading(true);
      const data = new FormData();
      data.append('query_id', openQuery ? openQuery.id : 1);
      data.append('bill_id', bill.id);
      data.append('reply_text', replyText);

      files.forEach(f => {
        data.append('documents', f);
      });

      const res = await api.replyQuery(data);
      if (res.success) {
        onReplied(res.bill);
        onClose();
      } else {
        setError(res.message || 'Failed to submit response');
      }
    } catch (err) {
      setError(err.message || 'Server error submitting query response');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Respond to HO Query & Resubmit"
      subtitle={`Bill: ${bill.internal_bill_id} • Status: Query Raised`}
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
            <Send className="w-4 h-4" />
            {loading ? 'Resubmitting...' : 'Upload Docs & Resubmit to HO'}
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

        {/* Display Query Raised by HO */}
        {openQuery && (
          <div className="p-3.5 bg-amber-50 rounded-lg border border-amber-300">
            <span className="font-bold text-amber-900 block mb-1">
              HO Query (Reason: {openQuery.query_reason_code.replace(/_/g, ' ').toUpperCase()}):
            </span>
            <p className="text-xs text-amber-800 font-medium leading-relaxed">
              "{openQuery.query_text}"
            </p>
          </div>
        )}

        <div>
          <label className="block font-bold text-slate-800 mb-1">
            Branch Reply & Clarification <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={3}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="e.g. Scanned copy of gate weighbridge slip and test certificate attached as requested."
            className="w-full p-2.5 rounded border border-slate-300 font-medium text-slate-900"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-800 mb-1">
            Attach Missing / Clarification Documents
          </label>
          <input
            type="file"
            multiple
            onChange={(e) => setFiles(Array.from(e.target.files))}
            className="w-full p-2 border border-dashed border-slate-300 rounded bg-slate-50 text-xs"
          />
          {files.length > 0 && (
            <p className="text-[11px] text-emerald-700 font-semibold mt-1">
              ✓ {files.length} file(s) attached
            </p>
          )}
        </div>
      </form>
    </Modal>
  );
}
