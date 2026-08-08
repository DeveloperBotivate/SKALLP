import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/formatters';
import {
  Upload, AlertTriangle, ShieldCheck, FileCheck, Info,
  Building, Paperclip, CheckCircle2, Lock
} from 'lucide-react';

export default function BillCreateModal({
  isOpen,
  onClose,
  onBillCreated,
  branches = [],
  projects = [],
  vendors = [],
  billTypes = []
}) {
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    branch_id: user?.branch_id || 1,
    project_id: user?.project_id || 1,
    vendor_id: '',
    bill_type: 'tax_invoice',
    invoice_number: '',
    invoice_date: new Date().toISOString().split('T')[0],
    invoice_amount: '',
    gst_amount: '',
    net_bill_amount: '',
    po_wo_number: '',
    material_service_desc: '',
    due_date: '',
    bill_category: 'Raw Material',
    remarks: '',
    is_duplicate_override: false,
    duplicate_override_reason: ''
  });

  const [files, setFiles] = useState([]);
  const [duplicateWarning, setDuplicateWarning] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Auto-fill branch and project if user has them assigned
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        branch_id: user.branch_id || (branches[0] ? branches[0].id : 1),
        project_id: user.project_id || (projects[0] ? projects[0].id : 1)
      }));
    }
  }, [user, branches, projects, isOpen]);

  // Selected vendor details
  const selectedVendor = vendors.find(v => v.id === parseInt(formData.vendor_id, 10));
  const selectedBillType = billTypes.find(bt => bt.id === formData.bill_type) || {
    requiredDocs: ['Invoice Copy', 'Purchase Order', 'Delivery Challan']
  };

  // Live duplicate check on vendor, invoice no, amount change
  useEffect(() => {
    async function checkDup() {
      if (formData.vendor_id && formData.invoice_number && formData.invoice_amount) {
        try {
          const res = await api.checkDuplicate({
            vendor_id: formData.vendor_id,
            invoice_number: formData.invoice_number,
            invoice_amount: formData.invoice_amount
          });
          if (res.isDuplicate) {
            setDuplicateWarning(res);
          } else {
            setDuplicateWarning(null);
          }
        } catch {
          // ignore
        }
      } else {
        setDuplicateWarning(null);
      }
    }
    const timer = setTimeout(checkDup, 300);
    return () => clearTimeout(timer);
  }, [formData.vendor_id, formData.invoice_number, formData.invoice_amount]);

  // Auto-calculate Net Bill Amount
  const handleAmountChange = (invAmt, gstAmt) => {
    const inv = parseFloat(invAmt) || 0;
    const gst = parseFloat(gstAmt) || 0;
    setFormData(prev => ({
      ...prev,
      invoice_amount: invAmt,
      gst_amount: gstAmt,
      net_bill_amount: inv > 0 ? String(inv) : ''
    }));
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files);
    setFiles(selected);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.vendor_id || !formData.invoice_number || !formData.invoice_amount || !formData.material_service_desc) {
      setError('Please fill in all mandatory fields: Vendor, Invoice Number, Amount, and Material Description.');
      return;
    }

    if (duplicateWarning?.isDuplicate && !formData.is_duplicate_override) {
      setError('Duplicate Invoice detected. Please check or enable exception override with a justification.');
      return;
    }

    if (formData.is_duplicate_override && !formData.duplicate_override_reason) {
      setError('Please provide a mandatory reason/justification for overriding the duplicate invoice warning.');
      return;
    }

    try {
      setLoading(true);
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        data.append(key, formData[key]);
      });

      files.forEach(f => {
        data.append('documents', f);
      });

      const res = await api.createBill(data);
      if (res.success) {
        onBillCreated(res.bill);
        onClose();
      } else {
        setError(res.message || 'Failed to create bill');
      }
    } catch (err) {
      setError(err.message || 'Server error while submitting bill');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Upload Bill / Register Invoice"
      subtitle="Step 1: Record bill in 'Bill Received' status. Separate payment requests can be raised later."
      maxWidth="max-w-4xl"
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
            {loading ? 'Submitting...' : 'Register Bill in System'}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5 text-xs">

        {error && (
          <div className="p-3 rounded bg-red-50 text-red-700 border border-red-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Validation Error</p>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Section 1: Location & Vendor */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50/70 p-4 rounded-lg border border-slate-200">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Branch / Office <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.branch_id}
              onChange={(e) => setFormData({ ...formData, branch_id: e.target.value })}
              className="w-full p-2 rounded border border-slate-300 bg-white font-medium focus:ring-1 focus:ring-blue-500"
            >
              {branches.map(b => (
                <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Project Site <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.project_id}
              onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
              className="w-full p-2 rounded border border-slate-300 bg-white font-medium focus:ring-1 focus:ring-blue-500"
            >
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.code})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Select Vendor (Central Master) <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.vendor_id}
              onChange={(e) => setFormData({ ...formData, vendor_id: e.target.value })}
              className="w-full p-2 rounded border border-slate-300 bg-white font-semibold text-blue-900 focus:ring-1 focus:ring-blue-500"
            >
              <option value="">-- Choose Authorized Vendor --</option>
              {vendors.map(v => (
                <option key={v.id} value={v.id}>
                  {v.trade_name || v.legal_name} ({v.vendor_code})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Central Vendor Bank Control Notice (Requirement 3) */}
        {selectedVendor && (
          <div className="p-3 bg-blue-50/60 rounded-lg border border-blue-200 flex items-center justify-between text-xs text-blue-900">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-blue-700 flex-shrink-0" />
              <div>
                <span className="font-bold">Locked Central Bank Details: </span>
                <span>{selectedVendor.bank_name} • A/C: <strong className="font-mono">{selectedVendor.bank_account_number}</strong> • IFSC: <strong className="font-mono">{selectedVendor.ifsc}</strong></span>
              </div>
            </div>
            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-blue-200 text-blue-800">
              Admin Authorized
            </span>
          </div>
        )}

        {/* Section 2: Bill Type & Invoice Details */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Bill / Transaction Type <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.bill_type}
              onChange={(e) => setFormData({ ...formData, bill_type: e.target.value })}
              className="w-full p-2 rounded border border-slate-300 bg-white font-medium"
            >
              {billTypes.map(bt => (
                <option key={bt.id} value={bt.id}>{bt.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Invoice / Bill Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.invoice_number}
              onChange={(e) => setFormData({ ...formData, invoice_number: e.target.value })}
              placeholder="e.g. INV-2026-891"
              className="w-full p-2 rounded border border-slate-300 font-mono font-bold uppercase focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Invoice Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={formData.invoice_date}
              onChange={(e) => setFormData({ ...formData, invoice_date: e.target.value })}
              className="w-full p-2 rounded border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              PO / Work Order Number
            </label>
            <input
              type="text"
              value={formData.po_wo_number}
              onChange={(e) => setFormData({ ...formData, po_wo_number: e.target.value })}
              placeholder="PO-SKA-RGH-2026-014"
              className="w-full p-2 rounded border border-slate-300 font-mono"
            />
          </div>
        </div>

        {/* Section 3: Financials */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Invoice Total Amount (₹) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={formData.invoice_amount}
              onChange={(e) => handleAmountChange(e.target.value, formData.gst_amount)}
              placeholder="1000000"
              className="w-full p-2 rounded border border-slate-300 font-mono font-bold text-base text-slate-900"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              GST Amount included (₹)
            </label>
            <input
              type="number"
              value={formData.gst_amount}
              onChange={(e) => handleAmountChange(formData.invoice_amount, e.target.value)}
              placeholder="180000"
              className="w-full p-2 rounded border border-slate-300 font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Payment Due Date
            </label>
            <input
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              className="w-full p-2 rounded border border-slate-300"
            />
          </div>
        </div>

        {/* Duplicate Invoice Warning Notice (Requirement 8) */}
        {duplicateWarning?.isDuplicate && (
          <div className="p-4 bg-amber-50 rounded-lg border-2 border-amber-300 space-y-2">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
              <AlertTriangle className="w-5 h-5 text-amber-600 animate-bounce" />
              <span>Possible Duplicate Invoice Detected!</span>
            </div>
            <p className="text-xs text-amber-800">
              An existing invoice with Invoice No <strong>{formData.invoice_number}</strong> for <strong>₹{parseFloat(formData.invoice_amount).toLocaleString('en-IN')}</strong> was already uploaded in bill <strong>{duplicateWarning.matchedBill?.internal_bill_id}</strong> on {duplicateWarning.matchedBill?.invoice_date}.
            </p>
            <div className="pt-2 border-t border-amber-200">
              <label className="flex items-center gap-2 font-bold text-amber-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_duplicate_override}
                  onChange={(e) => setFormData({ ...formData, is_duplicate_override: e.target.checked })}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span>I confirm this is a genuine exception / revised invoice. Override duplicate warning.</span>
              </label>

              {formData.is_duplicate_override && (
                <div className="mt-2">
                  <label className="block font-semibold text-amber-900 mb-1">
                    Mandatory Reason for Duplicate Override (Logged in permanent audit trail) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.duplicate_override_reason}
                    onChange={(e) => setFormData({ ...formData, duplicate_override_reason: e.target.value })}
                    placeholder="e.g. Revised tax invoice issued after weight adjustment or debit note reversal"
                    className="w-full p-2 rounded border border-amber-300 bg-white"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Section 4: Description & Remarks */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Material / Service Description <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={2}
            value={formData.material_service_desc}
            onChange={(e) => setFormData({ ...formData, material_service_desc: e.target.value })}
            placeholder="e.g. Supply of Direct Reduced Iron (DRI) Grade A pellets - 250 MT for Sponge Iron Plant"
            className="w-full p-2 rounded border border-slate-300 focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {/* Section 5: Dynamic Document Checklist & File Upload (Requirement 6) */}
        <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
              <Paperclip className="w-4 h-4 text-blue-600" />
              <span>Supporting Documents for {selectedBillType.label || 'Selected Bill'}</span>
            </span>
            <span className="text-[11px] text-slate-500">PDF, JPG, PNG up to 25MB</span>
          </div>

          {/* Checklist reminder pills */}
          <div className="flex flex-wrap gap-2 mb-3">
            {(selectedBillType.requiredDocs || []).map((docName, idx) => (
              <span key={idx} className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-medium flex items-center gap-1">
                <FileCheck className="w-3 h-3 text-blue-600" />
                {docName}
              </span>
            ))}
          </div>

          <input
            type="file"
            multiple
            onChange={handleFileChange}
            className="w-full p-2 border border-dashed border-slate-300 rounded bg-white text-xs text-slate-600 file:mr-4 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          {files.length > 0 && (
            <p className="mt-1 text-[11px] text-emerald-700 font-semibold">
              ✓ {files.length} file(s) selected: {files.map(f => f.name).join(', ')}
            </p>
          )}
        </div>

      </form>
    </Modal>
  );
}
