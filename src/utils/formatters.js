export function formatCurrency(amount) {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0.00';
  const num = parseFloat(amount);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2
  }).format(num);
}

export function formatCompactCurrency(amount) {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  const num = parseFloat(amount);
  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(2)} Cr`;
  }
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(2)} Lakh`;
  }
  return formatCurrency(num);
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString) {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch {
    return dateString;
  }
}

export function getStatusConfig(status) {
  switch (status) {
    case 'bill_received':
      return {
        label: 'Bill Received',
        subLabel: 'Payment Not Requested',
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
        dotClass: 'bg-slate-500',
        category: 'draft'
      };
    case 'awaiting_ho_verification':
    case 'submitted':
      return {
        label: 'Awaiting HO Verification',
        subLabel: 'Submitted by Branch',
        badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
        dotClass: 'bg-blue-600',
        category: 'verification'
      };
    case 'query_raised':
      return {
        label: 'Query Raised',
        subLabel: 'Action Required by Branch',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
        dotClass: 'bg-amber-600',
        category: 'action_required'
      };
    case 'resubmitted':
      return {
        label: 'Resubmitted to HO',
        subLabel: 'Query Response Attached',
        badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        dotClass: 'bg-indigo-600',
        category: 'verification'
      };
    case 'verified_awaiting_payment':
    case 'verified':
      return {
        label: 'Verified – Awaiting Payment',
        subLabel: 'Pending CA Action',
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300',
        dotClass: 'bg-emerald-600',
        category: 'ca'
      };
    case 'partially_paid':
      return {
        label: 'Partially Paid',
        subLabel: 'Balance Pending',
        badgeClass: 'bg-purple-50 text-purple-800 border-purple-300',
        dotClass: 'bg-purple-600',
        category: 'payment'
      };
    case 'fully_paid':
      return {
        label: 'Fully Paid / Closed',
        subLabel: 'Settled & Reconciled',
        badgeClass: 'bg-teal-50 text-teal-800 border-teal-300',
        dotClass: 'bg-teal-600',
        category: 'completed'
      };
    case 'advance_paid_final_invoice_pending':
      return {
        label: 'Advance Paid – Final Invoice Pending',
        subLabel: 'Proforma Reconcile Req',
        badgeClass: 'bg-orange-50 text-orange-800 border-orange-300',
        dotClass: 'bg-orange-600',
        category: 'action_required'
      };
    case 'rejected':
      return {
        label: 'Rejected by HO',
        subLabel: 'Non-Compliant',
        badgeClass: 'bg-red-50 text-red-700 border-red-200',
        dotClass: 'bg-red-600',
        category: 'rejected'
      };
    case 'cancelled':
      return {
        label: 'Cancelled',
        subLabel: 'Void Request',
        badgeClass: 'bg-gray-100 text-gray-500 border-gray-300',
        dotClass: 'bg-gray-400',
        category: 'cancelled'
      };
    default:
      return {
        label: status ? status.replace(/_/g, ' ').toUpperCase() : 'Unknown',
        subLabel: '',
        badgeClass: 'bg-gray-100 text-gray-700 border-gray-200',
        dotClass: 'bg-gray-500',
        category: 'default'
      };
  }
}

export function getPriorityConfig(priority) {
  switch (priority) {
    case 'critical':
      return {
        label: 'CRITICAL',
        badgeClass: 'bg-red-100 text-red-800 border-red-300 font-bold',
        pillClass: 'bg-red-600 text-white'
      };
    case 'urgent':
      return {
        label: 'URGENT',
        badgeClass: 'bg-amber-100 text-amber-900 border-amber-300 font-semibold',
        pillClass: 'bg-amber-500 text-white'
      };
    case 'normal':
    default:
      return {
        label: 'Normal',
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
        pillClass: 'bg-slate-400 text-white'
      };
  }
}

export function getBillTypeLabel(type) {
  switch (type) {
    case 'tax_invoice':
      return 'Tax Invoice';
    case 'proforma_invoice':
      return 'Proforma Invoice / Advance';
    case 'ra_bill':
      return 'RA Bill (Contractor)';
    case 'advance_request':
      return 'Advance Request';
    case 'reimbursement_expense':
      return 'Expense / Reimbursement';
    case 'other':
      return 'Other Bill';
    default:
      return type ? type.replace(/_/g, ' ') : 'Invoice';
  }
}
