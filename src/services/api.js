import { getDb, saveDb, getNextId } from './dbStore';

const delay = (ms = 400) => new Promise(res => setTimeout(res, ms));

const getCurrentUser = () => {
  const token = localStorage.getItem('skallp_token');
  if (!token) throw new Error('Unauthorized');
  const db = getDb();
  const user = db.users.find(u => u.id === parseInt(token, 10));
  if (!user) throw new Error('User not found');
  return user;
};

const logAudit = (db, user, action, entityType, entityId, oldStatus, newStatus, metadata, internalBillId = null) => {
  db.audit_logs.push({
    id: getNextId(db.audit_logs),
    user_id: user ? user.id : null,
    user_name: user ? user.name : 'System',
    user_role: user ? user.role : 'system',
    action,
    entity_type: entityType,
    entity_id: entityId,
    internal_bill_id: internalBillId,
    old_status: oldStatus,
    new_status: newStatus,
    metadata,
    created_at: new Date().toISOString()
  });
};

const notify = (db, role, title, message, type, billId, internalBillId, userId = null) => {
  db.notifications.push({
    id: getNextId(db.notifications),
    recipient_role: role,
    recipient_user_id: userId,
    title,
    message,
    type,
    bill_id: billId,
    internal_bill_id: internalBillId,
    is_read: false,
    created_at: new Date().toISOString()
  });
};

export const api = {
  // Auth
  login: async (email, password) => {
    await delay();
    const db = getDb();
    const user = db.users.find(u => u.email === email);
    if (!user) throw new Error('Invalid credentials');
    // fake token is just user ID
    localStorage.setItem('skallp_token', user.id);
    logAudit(db, user, 'USER_LOGIN', 'user', user.id, null, null, { email, role: user.role });
    saveDb(db);
    return { success: true, token: user.id.toString(), user };
  },
  getMe: async () => {
    await delay(100);
    return { success: true, user: getCurrentUser() };
  },
  getUsers: async () => {
    await delay();
    return { success: true, users: getDb().users };
  },
  createUser: async (userData) => {
    await delay();
    const db = getDb();
    const newUser = { id: getNextId(db.users), ...userData, is_active: true, created_at: new Date().toISOString() };
    db.users.push(newUser);
    saveDb(db);
    return { success: true, user: newUser };
  },

  // Masters
  getMasters: async () => {
    await delay(200);
    const db = getDb();
    return { 
      success: true, 
      branches: db.branches || [], 
      projects: db.projects || [],
      bill_types: [
        { id: 'tax_invoice', label: 'Tax Invoice' },
        { id: 'proforma_invoice', label: 'Proforma Invoice / Advance' },
        { id: 'ra_bill', label: 'RA Bill (Contractor)' }
      ],
      query_reasons: [
        { id: 'po_mismatch', label: 'PO/WO Mismatch' },
        { id: 'measurement_sheet_required', label: 'Measurement Sheet Required' },
        { id: 'gate_entry_missing', label: 'Gate Entry Missing' },
        { id: 'other', label: 'Other' }
      ]
    };
  },
  createBranch: async (data) => {
    await delay();
    const db = getDb();
    const branch = { id: getNextId(db.branches), ...data, created_at: new Date().toISOString() };
    db.branches.push(branch);
    saveDb(db);
    return { success: true, branch };
  },
  createProject: async (data) => {
    await delay();
    const db = getDb();
    const project = { id: getNextId(db.projects), ...data, created_at: new Date().toISOString() };
    db.projects.push(project);
    saveDb(db);
    return { success: true, project };
  },

  // Vendors
  getVendors: async () => {
    await delay();
    return { success: true, vendors: getDb().vendors };
  },
  getVendorById: async (id) => {
    await delay();
    const v = getDb().vendors.find(v => v.id === parseInt(id, 10));
    if (!v) throw new Error('Vendor not found');
    return { success: true, vendor: v };
  },
  createVendor: async (data) => {
    await delay();
    const db = getDb();
    const newV = { id: getNextId(db.vendors), ...data, created_at: new Date().toISOString() };
    db.vendors.push(newV);
    saveDb(db);
    return { success: true, vendor: newV };
  },
  updateVendor: async (id, data) => {
    await delay();
    const db = getDb();
    const idx = db.vendors.findIndex(v => v.id === parseInt(id, 10));
    if (idx === -1) throw new Error('Not found');
    db.vendors[idx] = { ...db.vendors[idx], ...data, updated_at: new Date().toISOString() };
    saveDb(db);
    return { success: true, vendor: db.vendors[idx] };
  },
  // Bills
  getBills: async () => {
    await delay();
    const db = getDb();
    const user = getCurrentUser();
    let bills = db.bills;
    if (user.role === 'purchase_officer') {
      bills = bills.filter(b => b.created_by_user_id === user.id);
    }
    const enriched = bills.map(b => {
      const vendor = db.vendors.find(v => v.id === b.vendor_id);
      const pr = db.payment_requests.filter(p => p.bill_id === b.id).sort((x, y) => y.id - x.id)[0];
      return { ...b, vendor_name: vendor?.trade_name || vendor?.legal_name, requested_amount: pr ? pr.requested_amount : 0 };
    });
    return { success: true, bills: enriched };
  },
  getBillById: async (id) => {
    await delay();
    const db = getDb();
    const bill = db.bills.find(b => b.id === parseInt(id, 10));
    if (!bill) throw new Error('Bill not found');
    const vendor = db.vendors.find(v => v.id === bill.vendor_id);
    const docs = db.bill_documents.filter(d => d.bill_id === bill.id);
    const prs = db.payment_requests.filter(p => p.bill_id === bill.id);
    const queries = db.ho_queries.filter(q => q.bill_id === bill.id);
    const txs = db.payment_transactions.filter(t => t.bill_id === bill.id);
    return { success: true, bill, vendor, documents: docs, payment_requests: prs, queries, transactions: txs };
  },
  checkDuplicate: async (data) => {
    await delay();
    const db = getDb();
    const dup = db.bills.find(b => b.vendor_id === parseInt(data.vendor_id,10) && b.invoice_number === data.invoice_number);
    return { success: true, is_duplicate: !!dup, existing_bill: dup };
  },
  createBill: async (formData) => {
    await delay();
    const db = getDb();
    const user = getCurrentUser();
    const newBill = {
      id: getNextId(db.bills),
      internal_bill_id: `SYS/${new Date().getFullYear()}/${Math.floor(Math.random()*1000)}`,
      branch_id: parseInt(formData.get('branch_id'), 10),
      project_id: formData.get('project_id') ? parseInt(formData.get('project_id'), 10) : null,
      vendor_id: parseInt(formData.get('vendor_id'), 10),
      bill_type: formData.get('bill_type'),
      invoice_number: formData.get('invoice_number'),
      invoice_date: formData.get('invoice_date'),
      invoice_amount: parseFloat(formData.get('invoice_amount')),
      net_bill_amount: parseFloat(formData.get('net_bill_amount')),
      status: 'bill_received',
      balance_payable: parseFloat(formData.get('net_bill_amount')),
      created_by_user_id: user.id,
      created_at: new Date().toISOString()
    };
    db.bills.push(newBill);
    logAudit(db, user, 'BILL_UPLOADED', 'bill', newBill.id, null, 'bill_received', { invoice: newBill.invoice_number }, newBill.internal_bill_id);
    saveDb(db);
    return { success: true, bill: newBill };
  },

  // Payment Requests
  raisePaymentRequest: async (data) => {
    await delay();
    const db = getDb();
    const user = getCurrentUser();
    const bill = db.bills.find(b => b.id === parseInt(data.bill_id, 10));
    const pr = {
      id: getNextId(db.payment_requests),
      bill_id: bill.id,
      requested_amount: parseFloat(data.requested_amount),
      priority: data.priority,
      status: 'submitted',
      requested_by_user_id: user.id,
      requested_at: new Date().toISOString()
    };
    db.payment_requests.push(pr);
    bill.status = 'awaiting_ho_verification';
    logAudit(db, user, 'PAYMENT_REQUEST_RAISED', 'payment_request', pr.id, 'bill_received', 'awaiting_ho_verification', {}, bill.internal_bill_id);
    notify(db, 'ho_verifier', 'New Payment Request', `Request for ₹${pr.requested_amount}`, 'submitted', bill.id, bill.internal_bill_id);
    saveDb(db);
    return { success: true };
  },

  // HO Verification
  getHoQueue: async () => {
    await delay();
    const db = getDb();
    const pendingVerification = db.bills.filter(b => b.status === 'awaiting_ho_verification').map(b => {
      const v = db.vendors.find(v => v.id === b.vendor_id);
      const pr = db.payment_requests.filter(p => p.bill_id === b.id).sort((x,y) => y.id - x.id)[0];
      return { ...b, vendor_name: v?.trade_name, latest_payment_request: pr };
    });
    
    const queriesSent = db.bills.filter(b => b.status === 'query_raised').map(b => {
      const v = db.vendors.find(v => v.id === b.vendor_id);
      return { ...b, vendor_name: v?.trade_name };
    });

    const verifiedToday = db.bills.filter(b => b.status === 'verified_awaiting_payment' || b.status === 'partially_paid').map(b => {
      const v = db.vendors.find(v => v.id === b.vendor_id);
      return { ...b, vendor_name: v?.trade_name };
    });

    return { 
      success: true, 
      pendingVerification, 
      queriesSent,
      verifiedToday,
      counts: {
        pending_verification: pendingVerification.length,
        pending: pendingVerification.length, // Alias for App.jsx sidebar
        queries_sent: queriesSent.length,
        verified_today: verifiedToday.length
      }
    };
  },
  verifyRequest: async (data) => {
    await delay();
    const db = getDb();
    const user = getCurrentUser();
    
    let pr = db.payment_requests.find(p => p.id === parseInt(data.payment_request_id, 10));
    let bill;

    if (pr) {
      bill = db.bills.find(b => b.id === pr.bill_id);
      pr.status = 'verified';
      pr.verified_amount = parseFloat(data.verified_amount);
      pr.verified_by_user_id = user.id;
      pr.verified_at = new Date().toISOString();
    } else {
      bill = db.bills.find(b => b.id === parseInt(data.bill_id, 10));
      if (!bill) throw new Error('Bill not found');
      pr = {
        id: getNextId(db.payment_requests),
        bill_id: bill.id,
        requested_amount: bill.balance_payable || bill.net_bill_amount,
        verified_amount: parseFloat(data.verified_amount),
        status: 'verified',
        verified_by_user_id: user.id,
        verified_at: new Date().toISOString(),
        priority: 'normal'
      };
      db.payment_requests.push(pr);
    }
    
    bill.status = 'verified_awaiting_payment';

    logAudit(db, user, 'HO_VERIFIED', 'bill', bill.id, 'awaiting_ho_verification', 'verified_awaiting_payment', {}, bill.internal_bill_id);
    notify(db, 'ca', 'Payment Verified', `Amount ₹${data.verified_amount} verified.`, 'verified', bill.id, bill.internal_bill_id);
    saveDb(db);
    return { success: true };
  },
  raiseQuery: async (data) => {
    await delay();
    const db = getDb();
    const user = getCurrentUser();
    const pr = db.payment_requests.find(p => p.id === parseInt(data.payment_request_id, 10));
    const bill = db.bills.find(b => b.id === pr.bill_id);
    
    pr.status = 'query_raised';
    bill.status = 'query_raised';
    db.ho_queries.push({
      id: getNextId(db.ho_queries),
      bill_id: bill.id,
      query_text: data.query_text,
      status: 'open',
      raised_at: new Date().toISOString()
    });
    saveDb(db);
    return { success: true };
  },

  // CA Payments
  getCaQueue: async () => {
    await delay();
    const db = getDb();
    
    const awaitingBills = db.bills.filter(b => b.status === 'verified_awaiting_payment' || b.status === 'partially_paid');
    const transactions = db.payment_transactions;
    const historyBills = db.bills.filter(b => transactions.some(t => t.bill_id === b.id));

    const enrich = (b) => {
      const v = db.vendors.find(v => v.id === b.vendor_id);
      const pr = db.payment_requests.filter(p => p.bill_id === b.id).sort((x,y) => y.id - x.id)[0];
      return { 
        ...b, 
        vendor_name: v?.trade_name, 
        latest_payment_request: pr,
        verified_amount: b.status === 'partially_paid' ? b.balance_payable : (pr ? pr.verified_amount : b.balance_payable) 
      };
    };

    const awaitingPayment = awaitingBills.map(enrich);
    
    const historyTransactions = transactions.map(tx => {
      const bill = db.bills.find(b => b.id === tx.bill_id) || {};
      const vendor = db.vendors.find(v => v.id === bill.vendor_id) || {};
      const branch = db.branches.find(br => br.id === bill.branch_id) || {};
      return {
        ...tx,
        internal_bill_id: bill.internal_bill_id,
        branch_name: branch.name || 'Unknown',
        vendor_name: vendor.trade_name || vendor.legal_name || 'Unknown Vendor',
        invoice_number: bill.invoice_number,
        paying_bank_account: tx.paying_bank_account || 'SKALLP Default'
      };
    }).sort((a, b) => new Date(b.payment_date || b.paid_at) - new Date(a.payment_date || a.paid_at));

    const highPriority = awaitingPayment.filter(b => b.latest_payment_request?.priority === 'urgent');

    const totalValueAwaiting = awaitingPayment.reduce((sum, b) => sum + parseFloat(b.verified_amount || 0), 0);
    const totalHistoryValue = transactions.reduce((sum, t) => sum + parseFloat(t.payment_amount || 0), 0);

    return { 
      success: true, 
      awaitingPayment, 
      highPriority,
      historyTransactions,
      metrics: {
        total_value_awaiting: totalValueAwaiting,
        total_history_value: totalHistoryValue,
        history_count: transactions.length,
        awaiting_payment: awaitingPayment.length,
        awaiting_count: awaitingPayment.length, // Alias for App.jsx sidebar
        high_priority: highPriority.length
      }
    };
  },
  processPayment: async (formData) => {
    await delay();
    const db = getDb();
    const user = getCurrentUser();
    
    const billId = parseInt(formData.get('bill_id'), 10);
    const paymentAmount = parseFloat(formData.get('payment_amount'));
    const mode = formData.get('payment_mode');
    const utr = formData.get('utr_reference_number');

    const bill = db.bills.find(b => b.id === billId);
    const pr = db.payment_requests.filter(p => p.bill_id === billId).sort((x,y) => y.id - x.id)[0];

    const isPartial = paymentAmount < (bill.balance_payable || bill.invoice_amount);
    const newStatus = isPartial ? 'partially_paid' : 'paid';
    
    bill.total_paid_amount = (bill.total_paid_amount || 0) + paymentAmount;
    bill.balance_payable = (bill.balance_payable || bill.invoice_amount) - paymentAmount;
    
    const oldStatus = bill.status;
    bill.status = newStatus;
    if (pr) pr.status = newStatus;

    db.payment_transactions.push({
      id: getNextId(db.payment_transactions),
      bill_id: billId,
      payment_request_id: pr ? pr.id : null,
      payment_amount: paymentAmount,
      payment_date: new Date().toISOString().split('T')[0],
      payment_mode: mode,
      utr_reference_number: utr,
      paid_by_user_id: user.id,
      paid_at: new Date().toISOString()
    });

    logAudit(db, user, isPartial ? 'PAYMENT_PROCESSED_PARTIAL' : 'PAYMENT_PROCESSED_FULL', 'payment', bill.id, oldStatus, newStatus, { payment_amount: paymentAmount, utr }, bill.internal_bill_id);
    notify(db, 'purchase_officer', 'Payment Released', `₹${paymentAmount} released via ${mode}`, 'payment_made', bill.id, bill.internal_bill_id, bill.created_by_user_id);
    
    saveDb(db);
    return { success: true };
  },
  getVendorSnapshot: async (vendorId) => {
    await delay();
    const db = getDb();
    const vid = parseInt(vendorId, 10);
    const vendorBills = db.bills.filter(b => b.vendor_id === vid);
    
    const totalInvoiced = vendorBills.reduce((sum, b) => sum + (b.invoice_amount || 0), 0);
    const totalPaid = vendorBills.reduce((sum, b) => sum + (b.total_paid_amount || 0), 0);
    const totalOutstanding = vendorBills.reduce((sum, b) => sum + (b.balance_payable || 0), 0);
    
    return {
      success: true,
      snapshot: {
        total_invoiced_value: totalInvoiced,
        total_paid_value: totalPaid,
        total_outstanding_value: totalOutstanding
      }
    };
  },

  // Dashboard & Misc
  getDashboardSummary: async () => {
    await delay();
    const db = getDb();
    const pendingHo = db.bills.filter(b => b.status === 'awaiting_ho_verification').length;
    const pendingCa = db.bills.filter(b => b.status === 'verified_awaiting_payment' || b.status === 'partially_paid').length;
    
    return {
      success: true,
      counts: {
        total_bills: db.bills.length,
        total_vendors: db.vendors.length,
        total_paid_amount: db.payment_transactions.reduce((sum, t) => sum + (t.payment_amount || 0), 0),
        pending_ho_count: pendingHo,
        pending_requests: pendingHo, // Alias for Sidebar
        pending_ca_count: pendingCa,
        awaiting_payment: pendingCa // Alias for Sidebar
      }
    };
  },
  getNotifications: async () => {
    await delay();
    const db = getDb();
    const user = getCurrentUser();
    const notifs = db.notifications.filter(n => n.recipient_role === user.role && (!n.recipient_user_id || n.recipient_user_id === user.id)).sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
    return { success: true, notifications: notifs };
  },
  markNotificationRead: async (id) => {
    const db = getDb();
    const notif = db.notifications.find(n => n.id === parseInt(id, 10));
    if (notif) notif.is_read = true;
    saveDb(db);
    return { success: true };
  },
  markAllNotificationsRead: async () => {
    const db = getDb();
    const user = getCurrentUser();
    db.notifications.forEach(n => {
      if (n.recipient_role === user.role && (!n.recipient_user_id || n.recipient_user_id === user.id)) {
        n.is_read = true;
      }
    });
    saveDb(db);
    return { success: true };
  },
  getAuditLogs: async () => {
    await delay();
    const db = getDb();
    return { success: true, logs: db.audit_logs.sort((a,b) => new Date(b.created_at) - new Date(a.created_at)) };
  }
};
