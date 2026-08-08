import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { formatDateTime } from '../utils/formatters';
import { History, Search, Filter, ShieldCheck, User } from 'lucide-react';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  useEffect(() => {
    fetchLogs();
  }, [actionFilter]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await api.getAuditLogs({ action: actionFilter, limit: 150 });
      if (res.success) {
        setLogs(res.logs || []);
      }
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = logs.filter(l => {
    const q = search.toLowerCase();
    return !search ||
      (l.user_name && l.user_name.toLowerCase().includes(q)) ||
      (l.action && l.action.toLowerCase().includes(q)) ||
      (l.internal_bill_id && l.internal_bill_id.toLowerCase().includes(q)) ||
      (l.new_status && l.new_status.toLowerCase().includes(q));
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black text-slate-900 tracking-tight">
              Immutable System Audit Trail
            </h1>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-100 font-bold">
              Append-Only Security Log
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Every bill upload, payment request, HO query, verification, and CA bank disbursement is permanently logged with IP & user timestamps
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 w-full sm:max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search User, Bill ID (e.g. RAI/26-27/...), Action..."
            className="w-full pl-9 pr-3 py-1.5 rounded border border-slate-300 focus:ring-1 focus:ring-blue-500 font-medium"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="p-1.5 rounded border border-slate-300 bg-white text-slate-700 text-xs w-full sm:w-auto font-medium"
        >
          <option value="">All Audit Actions</option>
          <option value="BILL_UPLOADED">Bill Uploaded</option>
          <option value="PAYMENT_REQUEST_RAISED">Payment Request Raised</option>
          <option value="HO_VERIFIED">HO Verified</option>
          <option value="QUERY_RAISED">Query Raised</option>
          <option value="QUERY_REPLIED_AND_RESUBMITTED">Query Replied & Resubmitted</option>
          <option value="PAYMENT_PROCESSED_PARTIAL">Payment Processed (Partial)</option>
          <option value="PAYMENT_PROCESSED_FULL">Payment Processed (Full)</option>
          <option value="VENDOR_BANK_DETAILS_AUTHORIZED">Vendor Bank Authorized</option>
        </select>
      </div>

      {/* Audit Log Table */}
      <div className="border border-slate-200 rounded-lg bg-white overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="table-header">
                <th className="py-3 px-4">Timestamp (IST)</th>
                <th className="py-3 px-3">User & Role</th>
                <th className="py-3 px-3">Action Performed</th>
                <th className="py-3 px-3">Internal Bill ID</th>
                <th className="py-3 px-3">Status Transition</th>
                <th className="py-3 px-4">Metadata Payload / Audit Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    Loading immutable audit logs...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    No matching audit entries found.
                  </td>
                </tr>
              ) : (
                filtered.map((log) => (
                  <tr key={log.id} className="table-row">
                    <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap">
                      {formatDateTime(log.created_at)}
                    </td>

                    <td className="py-2.5 px-3">
                      <div className="font-bold text-slate-900 font-sans">{log.user_name}</div>
                      <div className="text-[10px] text-slate-400 uppercase font-mono">{log.user_role}</div>
                    </td>

                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-[10px] border border-slate-300">
                        {log.action}
                      </span>
                    </td>

                    <td className="py-2.5 px-3">
                      {log.internal_bill_id ? (
                        <span className="bill-id-pill text-[10px]">{log.internal_bill_id}</span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 text-[10px]">
                      {log.new_status ? (
                        <div>
                          <span className="text-slate-400">{log.old_status || 'start'}</span>
                          <span className="mx-1 text-slate-500">➔</span>
                          <span className="font-bold text-blue-700">{log.new_status}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    <td className="py-2.5 px-4 text-[10px] text-slate-600">
                      {log.metadata ? (
                        <code className="bg-slate-50 p-1 rounded border border-slate-200 block truncate max-w-md">
                          {JSON.stringify(log.metadata)}
                        </code>
                      ) : (
                        <span>IP: {log.ip_address}</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
