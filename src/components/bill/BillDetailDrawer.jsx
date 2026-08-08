import React, { useState } from 'react';
import StatusBadge from '../common/StatusBadge';
import PriorityBadge from '../common/PriorityBadge';
import DocumentViewer from '../common/DocumentViewer';
import { formatCurrency, formatDate, formatDateTime, getBillTypeLabel } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import {
  X, FileText, Building, CreditCard, HelpCircle, History,
  ShieldCheck, ArrowUpRight, Lock, CheckCircle2, AlertTriangle, ExternalLink, Download
} from 'lucide-react';

export default function BillDetailDrawer({
  isOpen,
  onClose,
  bill,
  onRaisePaymentRequest,
  onVerify,
  onRaiseQuery,
  onReplyQuery,
  onPay,
  onLinkFinalInvoice,
  onViewVendorSnapshot
}) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDoc, setSelectedDoc] = useState(null);

  if (!isOpen || !bill) return null;

  const role = user ? user.role : 'purchase_officer';
  const documents = bill.documents || [];
  const requests = bill.payment_requests || [];
  const queries = bill.queries || [];
  const transactions = bill.transactions || [];
  const auditTrail = bill.audit_trail || [];
  const latestPR = requests[requests.length - 1] || bill.latest_payment_request;
  const openQuery = queries.find(q => q.status === 'open');

  const totalBill = parseFloat(bill.net_bill_amount || bill.invoice_amount || 0);
  const totalPaid = parseFloat(bill.total_paid_amount || 0);
  const balance = parseFloat(bill.balance_payable || 0);

  return (
    <>
      <div className="fixed inset-0 z-40 modal-overlay" onClick={onClose} />
      
      <div
        className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-white shadow-2xl border-l border-slate-200 flex flex-col drawer-slide"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bill-id-pill bg-slate-800 text-blue-300 border-slate-700">
                {bill.internal_bill_id}
              </span>
              <StatusBadge status={bill.status} size="xs" />
              {latestPR && <PriorityBadge priority={latestPR.priority} />}
            </div>
            <h3 className="text-sm font-bold text-slate-100 truncate">
              {bill.vendor_name} • Invoice: {bill.invoice_number}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-4 text-xs font-semibold overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview & Financials' },
            { id: 'documents', label: `Documents (${documents.length})` },
            { id: 'queries', label: `HO Queries (${queries.length})` },
            { id: 'payments', label: `Payments & UTR (${transactions.length})` },
            { id: 'audit', label: 'Audit Trail' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2.5 px-3 border-b-2 font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-700 font-bold bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Drawer Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-5">
              
              {/* Financial Breakdown Cards */}
              <div className="grid grid-cols-3 gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200 text-center font-mono">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Bill Amount</span>
                  <span className="text-base font-bold text-slate-900">{formatCurrency(totalBill)}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Paid to Date</span>
                  <span className="text-base font-bold text-emerald-700">{formatCurrency(totalPaid)}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Balance Outstanding</span>
                  <span className="text-base font-bold text-amber-700">{formatCurrency(balance)}</span>
                </div>
              </div>

              {/* Bill Details Grid */}
              <div className="space-y-3 bg-white p-4 rounded-lg border border-slate-200">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b pb-1.5">
                  Invoice & Material Details
                </h4>

                <div className="grid grid-cols-2 gap-3 text-slate-600">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Bill Type</span>
                    <span className="font-semibold text-slate-800">{getBillTypeLabel(bill.bill_type)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Invoice Date</span>
                    <span className="font-semibold text-slate-800">{formatDate(bill.invoice_date)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Branch / Project</span>
                    <span className="font-semibold text-slate-800">{bill.branch_name} • {bill.project_name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">PO / Work Order</span>
                    <span className="font-mono font-semibold text-slate-800">{bill.po_wo_number || 'N/A'}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400 block text-[10px]">Description</span>
                    <p className="font-medium text-slate-800 leading-relaxed mt-0.5">{bill.material_service_desc}</p>
                  </div>
                  {bill.remarks && (
                    <div className="col-span-2 bg-slate-50 p-2 rounded border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">Remarks</span>
                      <p className="text-slate-700">{bill.remarks}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Vendor & Centralized Bank Details Card */}
              <div className="space-y-3 bg-slate-900 text-white p-4 rounded-lg border border-slate-700">
                <div className="flex items-center justify-between border-b border-slate-700 pb-2">
                  <div className="flex items-center gap-1.5 font-bold text-slate-200">
                    <Building className="w-4 h-4 text-blue-400" />
                    <span>Vendor Master & Bank Controls</span>
                  </div>
                  <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-700">
                    Locked for Branch
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 font-mono text-[11px]">
                  <div>
                    <span className="text-slate-400 text-[10px] block">PAN</span>
                    <span className="font-semibold text-slate-200">{bill.vendor_pan || bill.vendor?.pan || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Bank Name</span>
                    <span className="font-semibold text-slate-200">{bill.vendor_bank_name || bill.vendor?.bank_name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Account No</span>
                    <span className="font-bold text-yellow-300">{bill.vendor_account_number || bill.vendor?.bank_account_number}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">IFSC</span>
                    <span className="font-bold text-slate-100">{bill.vendor_ifsc || bill.vendor?.ifsc}</span>
                  </div>
                </div>

                {role === 'ca' && (
                  <button
                    onClick={() => onViewVendorSnapshot(bill.vendor_id, bill.id)}
                    className="w-full mt-2 py-1.5 rounded bg-blue-900 hover:bg-blue-800 text-blue-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>Open Vendor Financial Exposure Snapshot</span>
                  </button>
                )}
              </div>

            </div>
          )}

          {/* TAB 2: ATTACHED SUPPORTING DOCUMENTS */}
          {activeTab === 'documents' && (
            <div className="space-y-3">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                Attached Compliance Documents ({documents.length})
              </h4>

              {documents.length === 0 ? (
                <div className="p-8 text-center text-slate-400 bg-slate-50 rounded border border-dashed">
                  No files attached yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                  {documents.map((doc) => (
                    <div key={doc.id} className="p-3 bg-white flex items-center justify-between hover:bg-slate-50">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded bg-blue-50 text-blue-600">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{doc.file_name}</p>
                          <p className="text-[10px] text-slate-400">
                            Type: <strong className="text-slate-600">{doc.document_type.replace(/_/g, ' ').toUpperCase()}</strong> • {formatDateTime(doc.uploaded_at)}
                          </p>
                          {doc.notes && <p className="text-[10px] text-slate-500 mt-0.5">{doc.notes}</p>}
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedDoc(doc)}
                        className="btn-secondary text-xs py-1 px-2.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Preview
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: HO QUERIES */}
          {activeTab === 'queries' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                  HO Verification Query History ({queries.length})
                </h4>
                {(role === 'purchase_officer' || role === 'admin') && openQuery && (
                  <button
                    onClick={() => onReplyQuery(bill)}
                    className="btn-primary text-xs py-1 px-2.5"
                  >
                    Reply to Query
                  </button>
                )}
              </div>

              {queries.length === 0 ? (
                <div className="p-8 text-center text-slate-400 bg-slate-50 rounded border border-dashed">
                  No queries raised on this bill. All documents compliant.
                </div>
              ) : (
                <div className="space-y-3">
                  {queries.map((q) => (
                    <div key={q.id} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-900 text-[11px] flex items-center gap-1">
                          <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                          <span>Category: {q.query_reason_code.replace(/_/g, ' ').toUpperCase()}</span>
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          q.status === 'open' ? 'bg-amber-200 text-amber-900' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {q.status.toUpperCase()}
                        </span>
                      </div>

                      <p className="text-slate-800 font-medium leading-relaxed bg-white p-2.5 rounded border border-slate-200">
                        "{q.query_text}"
                      </p>
                      <p className="text-[10px] text-slate-400">Raised at: {formatDateTime(q.raised_at)}</p>

                      {/* Reply section */}
                      {q.reply_text && (
                        <div className="mt-2 pt-2 border-t border-slate-200 bg-blue-50/70 p-2.5 rounded text-blue-950">
                          <span className="font-bold text-[10px] text-blue-800 block mb-0.5">
                            Branch Purchase Officer Reply:
                          </span>
                          <p className="text-xs font-medium">{q.reply_text}</p>
                          <p className="text-[10px] text-blue-500 mt-1">Replied: {formatDateTime(q.replied_at)}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PAYMENTS & UTR */}
          {activeTab === 'payments' && (
            <div className="space-y-4">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                Bank Payments & Installment History ({transactions.length})
              </h4>

              {transactions.length === 0 ? (
                <div className="p-8 text-center text-slate-400 bg-slate-50 rounded border border-dashed">
                  No bank disbursements recorded yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {transactions.map((tx, idx) => (
                    <div key={tx.id} className="p-4 bg-emerald-50/50 rounded-lg border border-emerald-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold font-mono text-emerald-900 text-sm">
                          Payment #{idx + 1}: {formatCurrency(tx.payment_amount)}
                        </span>
                        <span className="utr-pill text-xs">
                          UTR: {tx.utr_reference_number}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-slate-600 text-[11px] font-mono pt-1">
                        <div>
                          <span className="text-slate-400 text-[10px] block">Payment Date</span>
                          <span className="font-bold text-slate-800">{formatDate(tx.payment_date)}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[10px] block">Disbursement Mode</span>
                          <span className="font-bold text-slate-800">{tx.payment_mode}</span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-slate-400 text-[10px] block">Paying Bank Account</span>
                          <span className="font-semibold text-slate-800">{tx.paying_bank_account}</span>
                        </div>
                      </div>

                      {tx.payment_remarks && (
                        <p className="text-[11px] text-slate-700 italic bg-white p-2 rounded border border-slate-200">
                          {tx.payment_remarks}
                        </p>
                      )}

                      {tx.proof_file_name && (
                        <div className="pt-2 border-t border-emerald-200 flex items-center justify-between">
                          <span className="text-[11px] font-bold text-emerald-800 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Payment Confirmation Attached: {tx.proof_file_name}</span>
                          </span>
                          <button
                            onClick={() => setSelectedDoc(tx)}
                            className="text-[11px] text-blue-700 font-bold hover:underline"
                          >
                            View Advice
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: IMMUTABLE AUDIT TRAIL */}
          {activeTab === 'audit' && (
            <div className="space-y-3">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                Permanent System Audit Log
              </h4>

              <div className="space-y-2 border-l-2 border-slate-300 ml-2 pl-4">
                {auditTrail.map((log) => (
                  <div key={log.id} className="relative pb-3">
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-white" />
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-xs">{log.action}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{formatDateTime(log.created_at)}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Performed by <strong className="text-slate-800">{log.user_name}</strong> ({log.user_role})
                    </p>
                    {log.new_status && (
                      <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-500 font-mono">
                        <span>Status Transition: </span>
                        <span className="text-slate-400">{log.old_status || 'initial'}</span>
                        <span>➔</span>
                        <span className="font-bold text-blue-700">{log.new_status}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Drawer Action Bar */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <button onClick={onClose} className="btn-secondary text-xs">
            Close Drawer
          </button>

          <div className="flex items-center gap-2">
            {/* Purchase Officer Actions */}
            {(role === 'purchase_officer' || role === 'admin') && bill.status === 'bill_received' && (
              <button
                onClick={() => onRaisePaymentRequest(bill)}
                className="btn-primary text-xs"
              >
                Raise Payment Request
              </button>
            )}

            {(role === 'purchase_officer' || role === 'admin') && bill.status === 'advance_paid_final_invoice_pending' && (
              <button
                onClick={() => onLinkFinalInvoice(bill)}
                className="btn-emerald text-xs"
              >
                Upload Final Tax Invoice
              </button>
            )}

            {/* HO Verifier Actions */}
            {(role === 'ho_verifier' || role === 'admin') && (bill.status === 'awaiting_ho_verification' || bill.status === 'resubmitted') && (
              <>
                <button
                  onClick={() => onRaiseQuery(bill)}
                  className="btn-amber text-xs"
                >
                  Raise Query
                </button>
                <button
                  onClick={() => onVerify(bill)}
                  className="btn-emerald text-xs"
                >
                  Verify Payable Amount
                </button>
              </>
            )}

            {/* CA Actions */}
            {(role === 'ca' || role === 'admin') && bill.status === 'verified_awaiting_payment' && (
              <button
                onClick={() => onPay(bill)}
                className="btn-emerald text-xs font-bold"
              >
                <CreditCard className="w-4 h-4" />
                Process Payment & UTR
              </button>
            )}

            {(role === 'ca' || role === 'admin') && bill.status === 'partially_paid' && (
              <button
                onClick={() => onPay(bill)}
                className="btn-primary text-xs font-bold"
              >
                <CreditCard className="w-4 h-4" />
                Pay Next Installment (Bal: {formatCurrency(balance)})
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Embedded Document Viewer Modal */}
      {selectedDoc && (
        <DocumentViewer
          isOpen={!!selectedDoc}
          onClose={() => setSelectedDoc(null)}
          document={selectedDoc}
          title={`Document: ${selectedDoc.file_name || selectedDoc.proof_file_name}`}
        />
      )}
    </>
  );
}
