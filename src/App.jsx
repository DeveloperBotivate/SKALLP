import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from './context/AuthContext';
import { api } from './services/api';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import QuickSearchModal from './components/layout/QuickSearchModal';

// Pages
import PurchaseOfficerDashboard from './pages/PurchaseOfficerDashboard';
import HoVerificationDashboard from './pages/HoVerificationDashboard';
import CaPaymentDashboard from './pages/CaPaymentDashboard';
import AllBillsPage from './pages/AllBillsPage';
import VendorMasterPage from './pages/VendorMasterPage';
import AuditLogsPage from './pages/AuditLogsPage';
import AdminMasterPage from './pages/AdminMasterPage';
import LoginPage from './pages/LoginPage';

// Modals & Drawers
import BillCreateModal from './components/bill/BillCreateModal';
import PaymentRequestModal from './components/payment/PaymentRequestModal';
import HoVerificationModal from './components/verification/HoVerificationModal';
import RaiseQueryModal from './components/verification/RaiseQueryModal';
import QueryReplyModal from './components/verification/QueryReplyModal';
import CaPaymentModal from './components/ca/CaPaymentModal';
import CaVendorSnapshotModal from './components/ca/CaVendorSnapshotModal';
import ProformaLinkModal from './components/bill/ProformaLinkModal';
import BillDetailDrawer from './components/bill/BillDetailDrawer';
import VendorFormModal from './components/vendor/VendorFormModal';

export default function App() {
  const { user, token, loading: authLoading } = useAuth();

  // Navigation State
  const [activeTab, setActiveTab] = useState('dashboard');

  // Core Master Data
  const [bills, setBills] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [branches, setBranches] = useState([]);
  const [projects, setProjects] = useState([]);
  const [billTypes, setBillTypes] = useState([]);
  const [queryReasons, setQueryReasons] = useState([]);
  const [dashboardSummary, setDashboardSummary] = useState({});
  const [hoQueue, setHoQueue] = useState({});
  const [caQueue, setCaQueue] = useState({});

  // Active Modals & Selected Entities
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCreateBillOpen, setIsCreateBillOpen] = useState(false);
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);
  const [selectedVendorForEdit, setSelectedVendorForEdit] = useState(null);
  
  const [selectedBillForDrawer, setSelectedBillForDrawer] = useState(null);
  const [selectedBillForPayRequest, setSelectedBillForPayRequest] = useState(null);
  const [selectedBillForVerify, setSelectedBillForVerify] = useState(null);
  const [selectedBillForQuery, setSelectedBillForQuery] = useState(null);
  const [selectedBillForReply, setSelectedBillForReply] = useState(null);
  const [selectedBillForCaPay, setSelectedBillForCaPay] = useState(null);
  const [selectedBillForProformaLink, setSelectedBillForProformaLink] = useState(null);

  const [snapshotVendorId, setSnapshotVendorId] = useState(null);
  const [snapshotCurrentBillId, setSnapshotCurrentBillId] = useState(null);

  // Global Keybindings (Ctrl+K for Search)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Fetch all core datasets
  const refreshAllData = useCallback(async () => {
    if (!token) return;
    try {
      const [
        billsRes, vendorsRes, mastersRes, summaryRes, hoRes, caRes
      ] = await Promise.all([
        api.getBills(),
        api.getVendors(),
        api.getMasters(),
        api.getDashboardSummary(),
        api.getHoQueue().catch(() => ({})),
        api.getCaQueue().catch(() => ({}))
      ]);

      if (billsRes.success) setBills(billsRes.bills || []);
      if (vendorsRes.success) setVendors(vendorsRes.vendors || []);
      if (mastersRes.success) {
        setBranches(mastersRes.branches || []);
        setProjects(mastersRes.projects || []);
        setBillTypes(mastersRes.bill_types || []);
        setQueryReasons(mastersRes.query_reasons || []);
      }
      if (summaryRes.success) setDashboardSummary(summaryRes);
      if (hoRes.success) setHoQueue(hoRes);
      if (caRes.success) setCaQueue(caRes);
    } catch (err) {
      console.error('Failed to load application data:', err);
    }
  }, [token]);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData, user]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-300 font-mono text-xs">
        Initializing SKALLP Centralized Payment Gateway...
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  // Action Handlers
  const handleOpenBillDrawer = async (bill) => {
    try {
      const res = await api.getBillById(bill.id);
      if (res.success && res.bill) {
        setSelectedBillForDrawer(res.bill);
      } else {
        setSelectedBillForDrawer(bill);
      }
    } catch {
      setSelectedBillForDrawer(bill);
    }
  };

  const handleBillCreated = () => {
    refreshAllData();
  };

  const handlePaymentRequested = () => {
    refreshAllData();
    if (selectedBillForDrawer) setSelectedBillForDrawer(null);
  };

  const handleVerified = () => {
    refreshAllData();
    if (selectedBillForDrawer) setSelectedBillForDrawer(null);
  };

  const handleQueryRaised = () => {
    refreshAllData();
    if (selectedBillForDrawer) setSelectedBillForDrawer(null);
  };

  const handleQueryReplied = () => {
    refreshAllData();
    if (selectedBillForDrawer) setSelectedBillForDrawer(null);
  };

  const handlePaymentExecuted = () => {
    refreshAllData();
    if (selectedBillForDrawer) setSelectedBillForDrawer(null);
  };

  const handleProformaLinked = () => {
    refreshAllData();
    if (selectedBillForDrawer) setSelectedBillForDrawer(null);
  };

  const handleAuthorizeBank = async (vendorId) => {
    try {
      const res = await api.authorizeBankDetails(vendorId);
      if (res.success) {
        refreshAllData();
      }
    } catch (err) {
      alert(err.message || 'Authorization failed');
    }
  };

  const handleOpenVendorSnapshot = (vendorId, billId = null) => {
    setSnapshotVendorId(vendorId);
    setSnapshotCurrentBillId(billId);
  };

  // Render role-specific primary dashboard view
  const renderDashboardView = () => {
    if (user.role === 'ho_verifier') {
      return (
        <HoVerificationDashboard
          hoQueue={hoQueue}
          onVerify={(b) => setSelectedBillForVerify(b)}
          onRaiseQuery={(b) => setSelectedBillForQuery(b)}
          onReject={(b) => handleVerified()}
          onSelectBill={handleOpenBillDrawer}
          onRefresh={refreshAllData}
        />
      );
    }

    if (user.role === 'ca') {
      return (
        <CaPaymentDashboard
          caQueue={caQueue}
          onPay={(b) => setSelectedBillForCaPay(b)}
          onViewVendorSnapshot={handleOpenVendorSnapshot}
          onSelectBill={handleOpenBillDrawer}
        />
      );
    }

    // Default: Purchase Officer / Admin View
    return (
      <PurchaseOfficerDashboard
        bills={bills}
        dashboardSummary={dashboardSummary}
        onOpenCreateBill={() => setIsCreateBillOpen(true)}
        onSelectBill={handleOpenBillDrawer}
        onRaisePaymentRequest={(b) => setSelectedBillForPayRequest(b)}
        onReplyQuery={(b) => setSelectedBillForReply(b)}
        onLinkFinalInvoice={(b) => setSelectedBillForProformaLink(b)}
      />
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      
      {/* Top Navigation */}
      <Navbar onOpenSearch={() => setIsSearchOpen(true)} />

      {/* Main Layout Body */}
      <div className="flex-1 flex  w-full mx-auto">
        
        {/* Left Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenCreateBill={() => setIsCreateBillOpen(true)}
          counts={{
            total_bills: bills.length,
            pending_requests: hoQueue.counts?.pending || 0,
            awaiting_payment: caQueue.metrics?.awaiting_count || 0
          }}
        />

        {/* Content View Area */}
        <main className="flex-1 p-6 overflow-y-auto">
          
          {activeTab === 'dashboard' && renderDashboardView()}

          {activeTab === 'all_bills' && (
            <AllBillsPage
              bills={bills}
              onSelectBill={handleOpenBillDrawer}
              onOpenCreateBill={() => setIsCreateBillOpen(true)}
              onRaisePaymentRequest={(b) => setSelectedBillForPayRequest(b)}
            />
          )}

          {activeTab === 'ho_verification' && (
            <HoVerificationDashboard
              hoQueue={hoQueue}
              onVerify={(b) => setSelectedBillForVerify(b)}
              onRaiseQuery={(b) => setSelectedBillForQuery(b)}
              onReject={(b) => handleVerified()}
              onSelectBill={handleOpenBillDrawer}
              onRefresh={refreshAllData}
            />
          )}

          {activeTab === 'ca_payments' && (
            <CaPaymentDashboard
              caQueue={caQueue}
              onPay={(b) => setSelectedBillForCaPay(b)}
              onViewVendorSnapshot={handleOpenVendorSnapshot}
              onSelectBill={handleOpenBillDrawer}
            />
          )}

          {activeTab === 'vendor_master' && (
            <VendorMasterPage
              vendors={vendors}
              onEditVendor={(v) => {
                setSelectedVendorForEdit(v);
                setIsVendorModalOpen(true);
              }}
              onAuthorizeBank={handleAuthorizeBank}
              onOpenCreate={() => {
                setSelectedVendorForEdit(null);
                setIsVendorModalOpen(true);
              }}
            />
          )}

          {activeTab === 'audit_logs' && <AuditLogsPage />}

          {activeTab === 'admin_masters' && <AdminMasterPage />}

        </main>

      </div>

      {/* Global Quick Search Modal */}
      <QuickSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        bills={bills}
        onSelectBill={handleOpenBillDrawer}
      />

      {/* Bill Registration Modal (Step 1) */}
      <BillCreateModal
        isOpen={isCreateBillOpen}
        onClose={() => setIsCreateBillOpen(false)}
        onBillCreated={handleBillCreated}
        branches={branches}
        projects={projects}
        vendors={vendors}
        billTypes={billTypes}
      />

      {/* Payment Request Modal (Step 2) */}
      <PaymentRequestModal
        isOpen={!!selectedBillForPayRequest}
        onClose={() => setSelectedBillForPayRequest(null)}
        bill={selectedBillForPayRequest}
        onRequestSubmitted={handlePaymentRequested}
      />

      {/* HO Verification Modal */}
      <HoVerificationModal
        isOpen={!!selectedBillForVerify}
        onClose={() => setSelectedBillForVerify(null)}
        bill={selectedBillForVerify}
        onVerified={handleVerified}
      />

      {/* Raise Query Modal */}
      <RaiseQueryModal
        isOpen={!!selectedBillForQuery}
        onClose={() => setSelectedBillForQuery(null)}
        bill={selectedBillForQuery}
        queryReasons={queryReasons}
        onQueryRaised={handleQueryRaised}
      />

      {/* Query Reply Modal */}
      <QueryReplyModal
        isOpen={!!selectedBillForReply}
        onClose={() => setSelectedBillForReply(null)}
        bill={selectedBillForReply}
        onReplied={handleQueryReplied}
      />

      {/* CA Payment Execution Modal */}
      <CaPaymentModal
        isOpen={!!selectedBillForCaPay}
        onClose={() => setSelectedBillForCaPay(null)}
        bill={selectedBillForCaPay}
        onPaymentExecuted={handlePaymentExecuted}
      />

      {/* Vendor Financial Snapshot Popup */}
      <CaVendorSnapshotModal
        isOpen={!!snapshotVendorId}
        onClose={() => setSnapshotVendorId(null)}
        vendorId={snapshotVendorId}
        vendorName={vendors.find(v => v.id === snapshotVendorId)?.legal_name}
        currentBillId={snapshotCurrentBillId}
      />

      {/* Proforma Link Modal */}
      <ProformaLinkModal
        isOpen={!!selectedBillForProformaLink}
        onClose={() => setSelectedBillForProformaLink(null)}
        bill={selectedBillForProformaLink}
        onLinked={handleProformaLinked}
      />

      {/* Vendor Form Modal */}
      <VendorFormModal
        isOpen={isVendorModalOpen}
        onClose={() => {
          setIsVendorModalOpen(false);
          setSelectedVendorForEdit(null);
        }}
        vendor={selectedVendorForEdit}
        onSaved={() => refreshAllData()}
      />

      {/* Full Lifecycle Bill Drawer */}
      <BillDetailDrawer
        isOpen={!!selectedBillForDrawer}
        onClose={() => setSelectedBillForDrawer(null)}
        bill={selectedBillForDrawer}
        onRaisePaymentRequest={(b) => setSelectedBillForPayRequest(b)}
        onVerify={(b) => setSelectedBillForVerify(b)}
        onRaiseQuery={(b) => setSelectedBillForQuery(b)}
        onReplyQuery={(b) => setSelectedBillForReply(b)}
        onPay={(b) => setSelectedBillForCaPay(b)}
        onLinkFinalInvoice={(b) => setSelectedBillForProformaLink(b)}
        onViewVendorSnapshot={handleOpenVendorSnapshot}
      />

    </div>
  );
}
