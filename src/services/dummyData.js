export const dummyData = {
  branches: [
    { id: 1, code: "RAI", name: "Raipur Head Office", state: "Chhattisgarh", created_at: "2026-01-01T09:00:00.000Z" },
    { id: 2, code: "RGH", name: "Raigarh Plant", state: "Chhattisgarh", created_at: "2026-01-01T09:00:00.000Z" }
  ],
  projects: [
    { id: 1, code: "PRJ-01", name: "Sponge Iron Expansion", branch_id: 2, created_at: "2026-01-05T10:00:00.000Z" },
    { id: 2, code: "PRJ-02", name: "Solar Power Setup", branch_id: 1, created_at: "2026-01-10T10:00:00.000Z" }
  ],
  users: [
    { id: 1, name: "Rajesh Sharma (PO)", email: "purchase.raigarh@skallp.in", password_hash: "hash", role: "purchase_officer", branch_id: 2, project_id: 1, is_active: true },
    { id: 2, name: "Vikram Sen (PO Kanker)", email: "purchase.kanker@skallp.in", password_hash: "hash", role: "purchase_officer", branch_id: 2, project_id: 1, is_active: true },
    { id: 4, name: "Pooja Agrawal (HO)", email: "verifier.raipur@skallp.in", password_hash: "hash", role: "ho_verifier", branch_id: 1, project_id: null, is_active: true },
    { id: 5, name: "Sanjay Singhal (CA)", email: "ca.raipur@skallp.in", password_hash: "hash", role: "ca", branch_id: 1, project_id: null, is_active: true },
    { id: 6, name: "System Admin", email: "admin@skallp.in", password_hash: "hash", role: "admin", branch_id: 1, project_id: null, is_active: true }
  ],
  vendors: [
    { id: 1, vendor_code: "VEN-001", legal_name: "ABC Steel Pvt Ltd", trade_name: "ABC Steel", gstin: "22AAACA1234F1Z5", bank_details_authorized: true },
    { id: 2, vendor_code: "VEN-002", legal_name: "Jindal Refractories", trade_name: "Jindal Ref", gstin: "22AABCJ9876K1Z2", bank_details_authorized: true },
    { id: 3, vendor_code: "VEN-003", legal_name: "Chhattisgarh Logistics", trade_name: "CG Logistics", gstin: "22AACCC5544L1Z9", bank_details_authorized: true }
  ],
  bills: [
    {
      id: 1, internal_bill_id: "RGH/26-27/001", branch_id: 2, project_id: 1, vendor_id: 1, bill_type: "tax_invoice", 
      invoice_number: "INV-101", invoice_date: "2026-08-01", invoice_amount: 500000, net_bill_amount: 500000,
      status: "awaiting_ho_verification", balance_payable: 500000, created_by_user_id: 1, created_at: new Date().toISOString()
    },
    {
      id: 2, internal_bill_id: "RGH/26-27/002", branch_id: 2, project_id: 1, vendor_id: 2, bill_type: "tax_invoice", 
      invoice_number: "INV-102", invoice_date: "2026-08-05", invoice_amount: 250000, net_bill_amount: 250000,
      status: "verified_awaiting_payment", balance_payable: 250000, created_by_user_id: 1, created_at: new Date().toISOString()
    },
    {
      id: 3, internal_bill_id: "RGH/26-27/003", branch_id: 2, project_id: 2, vendor_id: 3, bill_type: "proforma_invoice", 
      invoice_number: "PI-201", invoice_date: "2026-08-06", invoice_amount: 100000, net_bill_amount: 100000,
      status: "paid", total_paid_amount: 100000, balance_payable: 0, created_by_user_id: 1, created_at: new Date().toISOString()
    }
  ],
  payment_requests: [
    { id: 1, bill_id: 1, requested_amount: 500000, priority: "urgent", status: "submitted", requested_by_user_id: 1 },
    { id: 2, bill_id: 2, requested_amount: 250000, priority: "normal", status: "verified", requested_by_user_id: 1, verified_amount: 250000, verified_by_user_id: 4 },
    { id: 3, bill_id: 3, requested_amount: 100000, priority: "urgent", status: "paid", requested_by_user_id: 1, verified_amount: 100000, verified_by_user_id: 4 }
  ],
  payment_transactions: [
    { id: 1, bill_id: 3, payment_request_id: 3, payment_amount: 100000, payment_mode: "RTGS", utr_reference_number: "UTRX12345", paid_by_user_id: 5 }
  ],
  bill_documents: [],
  ho_queries: [],
  audit_logs: [],
  notifications: []
};
