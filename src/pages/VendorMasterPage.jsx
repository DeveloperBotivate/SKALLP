import React from 'react';
import VendorMasterTable from '../components/vendor/VendorMasterTable';
import { Building, ShieldCheck, Lock } from 'lucide-react';

export default function VendorMasterPage({
  vendors = [],
  onEditVendor,
  onAuthorizeBank,
  onOpenCreate
}) {
  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black text-slate-900 tracking-tight">
              Centralized Vendor Master
            </h1>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
              Single Source of Truth
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Centralized bank account controls • Purchase Officers auto-pull verified details to prevent wrong bank disbursements
          </p>
        </div>
      </div>

      <VendorMasterTable
        vendors={vendors}
        onEditVendor={onEditVendor}
        onAuthorizeBank={onAuthorizeBank}
        onOpenCreate={onOpenCreate}
      />

    </div>
  );
}
