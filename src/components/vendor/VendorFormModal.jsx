import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Lock, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function VendorFormModal({
  isOpen,
  onClose,
  vendor = null,
  onSaved
}) {
  const { user } = useAuth();
  const isAdmin = user && user.role === 'admin';

  const [formData, setFormData] = useState({
    legal_name: '',
    trade_name: '',
    pan: '',
    gstin: '',
    msme_status: 'not_registered',
    address: '',
    contact_person: '',
    mobile: '',
    email: '',
    bank_name: '',
    beneficiary_name: '',
    bank_account_number: '',
    ifsc: '',
    vendor_category: 'Raw Material',
    is_active: true
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (vendor) {
      setFormData({
        legal_name: vendor.legal_name || '',
        trade_name: vendor.trade_name || '',
        pan: vendor.pan || '',
        gstin: vendor.gstin || '',
        msme_status: vendor.msme_status || 'not_registered',
        address: vendor.address || '',
        contact_person: vendor.contact_person || '',
        mobile: vendor.mobile || '',
        email: vendor.email || '',
        bank_name: vendor.bank_name || '',
        beneficiary_name: vendor.beneficiary_name || '',
        bank_account_number: vendor.bank_account_number || '',
        ifsc: vendor.ifsc || '',
        vendor_category: vendor.vendor_category || 'Raw Material',
        is_active: vendor.is_active !== undefined ? vendor.is_active : true
      });
      setError(null);
    } else {
      setFormData({
        legal_name: '',
        trade_name: '',
        pan: '',
        gstin: '',
        msme_status: 'not_registered',
        address: '',
        contact_person: '',
        mobile: '',
        email: '',
        bank_name: '',
        beneficiary_name: '',
        bank_account_number: '',
        ifsc: '',
        vendor_category: 'Raw Material',
        is_active: true
      });
      setError(null);
    }
  }, [vendor, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.legal_name || !formData.pan || !formData.gstin || !formData.bank_name || !formData.bank_account_number || !formData.ifsc) {
      setError('Please provide all mandatory fields: Legal Name, PAN, GSTIN, Bank Name, Account Number, and IFSC.');
      return;
    }

    try {
      setLoading(true);
      let res;
      if (vendor && vendor.id) {
        res = await api.updateVendor(vendor.id, formData);
      } else {
        res = await api.createVendor(formData);
      }

      if (res.success) {
        onSaved(res.vendor);
        onClose();
      } else {
        setError(res.message || 'Failed to save vendor');
      }
    } catch (err) {
      setError(err.message || 'Server error saving vendor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={vendor ? `Edit Vendor: ${vendor.vendor_code}` : 'Add New Master Vendor'}
      subtitle="Central Vendor Master: Bank details are locked for branch users to prevent unauthorized modifications."
      maxWidth="max-w-3xl"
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
            {loading ? 'Saving...' : vendor ? 'Save Vendor Changes' : 'Create Vendor Master'}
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

        {/* Basic Vendor Identity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Legal Business Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.legal_name}
              onChange={(e) => setFormData({ ...formData, legal_name: e.target.value })}
              placeholder="e.g. ABC Steel & Alloys Private Limited"
              className="w-full p-2 rounded border border-slate-300 font-semibold"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Trade / Display Name
            </label>
            <input
              type="text"
              value={formData.trade_name}
              onChange={(e) => setFormData({ ...formData, trade_name: e.target.value })}
              placeholder="e.g. ABC Steel Raipur"
              className="w-full p-2 rounded border border-slate-300"
            />
          </div>
        </div>

        {/* Tax Identifiers & Category */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="block font-bold text-slate-800 mb-1">
              PAN Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.pan}
              onChange={(e) => setFormData({ ...formData, pan: e.target.value.toUpperCase() })}
              placeholder="AAACA1234F"
              className="w-full p-2 rounded border border-slate-300 font-mono font-bold uppercase"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">
              GSTIN <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.gstin}
              onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
              placeholder="22AAACA1234F1Z5"
              className="w-full p-2 rounded border border-slate-300 font-mono font-bold uppercase"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">
              MSME Status
            </label>
            <select
              value={formData.msme_status}
              onChange={(e) => setFormData({ ...formData, msme_status: e.target.value })}
              className="w-full p-2 rounded border border-slate-300 bg-white font-medium"
            >
              <option value="registered">MSME Registered (Micro/Small)</option>
              <option value="not_registered">Not Registered</option>
              <option value="exempted">Exempted</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Vendor Category
            </label>
            <select
              value={formData.vendor_category}
              onChange={(e) => setFormData({ ...formData, vendor_category: e.target.value })}
              className="w-full p-2 rounded border border-slate-300 bg-white font-medium"
            >
              <option value="Raw Material">Raw Material</option>
              <option value="Consumables">Consumables</option>
              <option value="Contractor / Civil">Contractor / Civil</option>
              <option value="Transport / Logistics">Transport / Logistics</option>
              <option value="Machinery & Spares">Machinery & Spares</option>
              <option value="Professional Services">Professional Services</option>
              <option value="General Utilities">General Utilities</option>
            </select>
          </div>
        </div>

        {/* Central Banking Controls (Requirement 3) */}
        <div className="p-4 bg-slate-900 text-white rounded-lg border border-slate-700 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-700 pb-2">
            <span className="font-bold text-sm text-slate-100 flex items-center gap-2">
              <Lock className="w-4 h-4 text-blue-400" />
              <span>Central Vendor Bank Details (Strict Security Control)</span>
            </span>
            <span className="text-[10px] text-slate-400">
              Audit logged on change
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-900">
            <div>
              <label className="block font-bold text-slate-300 mb-1 text-[11px]">
                Bank Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={formData.bank_name}
                onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                placeholder="e.g. HDFC Bank Ltd"
                className="w-full p-2 rounded border border-slate-300 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1 text-[11px]">
                Beneficiary Name on A/C <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={formData.beneficiary_name}
                onChange={(e) => setFormData({ ...formData, beneficiary_name: e.target.value })}
                placeholder="e.g. ABC STEEL AND ALLOYS PRIVATE LIMITED"
                className="w-full p-2 rounded border border-slate-300 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1 text-[11px]">
                Bank Account Number <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={formData.bank_account_number}
                onChange={(e) => setFormData({ ...formData, bank_account_number: e.target.value })}
                placeholder="50200049281729"
                className="w-full p-2 rounded border border-slate-300 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1 text-[11px]">
                IFSC Code <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={formData.ifsc}
                onChange={(e) => setFormData({ ...formData, ifsc: e.target.value.toUpperCase() })}
                placeholder="HDFC0000124"
                className="w-full p-2 rounded border border-slate-300 font-mono font-bold uppercase"
              />
            </div>
          </div>
        </div>

        {/* Contact & Address */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Contact Person
            </label>
            <input
              type="text"
              value={formData.contact_person}
              onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
              placeholder="Mr. Alok Goyal"
              className="w-full p-2 rounded border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Mobile Number
            </label>
            <input
              type="text"
              value={formData.mobile}
              onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
              placeholder="+91 94252 11223"
              className="w-full p-2 rounded border border-slate-300 font-mono"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="accounts@vendor.com"
              className="w-full p-2 rounded border border-slate-300"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block font-bold text-slate-800 mb-1">
              Registered Office / Factory Address
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Plot 45-B, Urla Industrial Complex, Raipur, CG - 492003"
              className="w-full p-2 rounded border border-slate-300"
            />
          </div>
        </div>

      </form>
    </Modal>
  );
}
