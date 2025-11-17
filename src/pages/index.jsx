import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Properties from "./Properties";

import Transactions from "./Transactions";

import Reports from "./Reports";

import PropertyManager from "./PropertyManager";

import TaxCalculator from "./TaxCalculator";

import FinancialStatements from "./FinancialStatements";

import Analytics from "./Analytics";

import Tenants from "./Tenants";

import PropertyManagers from "./PropertyManagers";

import Calendar from "./Calendar";

import BusinessManagement from "./BusinessManagement";

import EmployeeManagement from "./EmployeeManagement";

import AccountSettings from "./AccountSettings";

import SuperAdminDashboard from "./SuperAdminDashboard";

import LeaseManagement from "./LeaseManagement";

import MaintenanceManagement from "./MaintenanceManagement";

import Vendors from "./Vendors";

import TenantPortal from "./TenantPortal";

import LeaseDocuments from "./LeaseDocuments";

import LeaseTemplateUpload from "./LeaseTemplateUpload";

import Messages from "./Messages";

import LegalCompliance from "./LegalCompliance";

import ArchivedLegalItems from "./ArchivedLegalItems";

import TenantComplaints from "./TenantComplaints";

import DataUpload from "./DataUpload";

import FinanceAccounts from "./FinanceAccounts";

import PrivacyPolicy from "./PrivacyPolicy";

import SupabaseSync from "./SupabaseSync";

import LeaseTemplates from "./LeaseTemplates";

import Buildings from "./Buildings";

import EmployeeLogin from "./EmployeeLogin";

import EmployeeDashboard from "./EmployeeDashboard";

import EmployeeRegister from "./EmployeeRegister";

import ForgotPassword from "./ForgotPassword";

import ResetPassword from "./ResetPassword";

import TenantAccounts from "./TenantAccounts";

import SubscriptionLanding from "./SubscriptionLanding";

import AdminDashboard from "./AdminDashboard";

import PropertyDetail from "./PropertyDetail";

import SalePropertyDetail from "./SalePropertyDetail";

import PublicPropertyView from "./PublicPropertyView";

import DataDownload from "./DataDownload";

import DataBackup from "./DataBackup";

import BouncedCheques from "./BouncedCheques";

import SalesTransactions from "./SalesTransactions";

import Owners from "./Owners";

import ProtectedRoute from "../components/ProtectedRoute";

import { BrowserRouter as Router, Route, Routes, useLocation, Navigate } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Properties: Properties,
    
    Transactions: Transactions,
    
    Reports: Reports,
    
    PropertyManager: PropertyManager,
    
    TaxCalculator: TaxCalculator,
    
    FinancialStatements: FinancialStatements,
    
    Analytics: Analytics,
    
    Tenants: Tenants,
    
    PropertyManagers: PropertyManagers,
    
    Calendar: Calendar,
    
    BusinessManagement: BusinessManagement,
    
    EmployeeManagement: EmployeeManagement,
    
    AccountSettings: AccountSettings,
    
    SuperAdminDashboard: SuperAdminDashboard,
    
    LeaseManagement: LeaseManagement,
    
    MaintenanceManagement: MaintenanceManagement,
    
    Vendors: Vendors,
    
    TenantPortal: TenantPortal,
    
    LeaseDocuments: LeaseDocuments,
    
    LeaseTemplateUpload: LeaseTemplateUpload,
    
    Messages: Messages,
    
    LegalCompliance: LegalCompliance,
    
    ArchivedLegalItems: ArchivedLegalItems,
    
    TenantComplaints: TenantComplaints,
    
    DataUpload: DataUpload,
    
    FinanceAccounts: FinanceAccounts,
    
    PrivacyPolicy: PrivacyPolicy,
    
    SupabaseSync: SupabaseSync,
    
    LeaseTemplates: LeaseTemplates,
    
    Buildings: Buildings,
    
    EmployeeLogin: EmployeeLogin,
    
    EmployeeDashboard: EmployeeDashboard,

    EmployeeRegister: EmployeeRegister,

    ForgotPassword: ForgotPassword,

    ResetPassword: ResetPassword,
    
    TenantAccounts: TenantAccounts,
    
    SubscriptionLanding: SubscriptionLanding,
    
    AdminDashboard: AdminDashboard,
    
    PropertyDetail: PropertyDetail,
    
    SalePropertyDetail: SalePropertyDetail,
    
    PublicPropertyView: PublicPropertyView,
    
    DataDownload: DataDownload,
    
    DataBackup: DataBackup,
    
    BouncedCheques: BouncedCheques,
    
    SalesTransactions: SalesTransactions,
    
    Owners: Owners,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    // Public routes that don't require authentication
    const publicRoutes = [
        <Route key="employee-login" path="/EmployeeLogin" element={<EmployeeLogin />} />,
        <Route key="employee-register" path="/EmployeeRegister" element={<EmployeeRegister />} />,
        <Route key="forgot-password" path="/ForgotPassword" element={<ForgotPassword />} />,
        <Route key="reset-password" path="/ResetPassword" element={<ResetPassword />} />,
        <Route key="public-property" path="/PublicPropertyView" element={<PublicPropertyView />} />,
        <Route key="subscription" path="/SubscriptionLanding" element={<SubscriptionLanding />} />,
        <Route key="privacy" path="/PrivacyPolicy" element={<PrivacyPolicy />} />
    ];

    // Protected routes wrapped in Layout
    const protectedContent = (
        <Layout currentPageName={currentPage}>
            <Routes>            
                <Route path="/" element={<Dashboard />} />
                <Route path="/Dashboard" element={<Dashboard />} />
                <Route path="/Properties" element={<Properties />} />
                <Route path="/Transactions" element={<Transactions />} />
                <Route path="/Reports" element={<Reports />} />
                <Route path="/PropertyManager" element={<PropertyManager />} />
                <Route path="/TaxCalculator" element={<TaxCalculator />} />
                <Route path="/FinancialStatements" element={<FinancialStatements />} />
                <Route path="/Analytics" element={<Analytics />} />
                <Route path="/Tenants" element={<Tenants />} />
                <Route path="/PropertyManagers" element={<PropertyManagers />} />
                <Route path="/Calendar" element={<Calendar />} />
                <Route path="/BusinessManagement" element={<BusinessManagement />} />
                <Route path="/EmployeeManagement" element={<EmployeeManagement />} />
                <Route path="/AccountSettings" element={<AccountSettings />} />
                <Route path="/SuperAdminDashboard" element={<SuperAdminDashboard />} />
                <Route path="/LeaseManagement" element={<LeaseManagement />} />
                <Route path="/MaintenanceManagement" element={<MaintenanceManagement />} />
                <Route path="/Vendors" element={<Vendors />} />
                <Route path="/TenantPortal" element={<TenantPortal />} />
                <Route path="/LeaseDocuments" element={<LeaseDocuments />} />
                <Route path="/LeaseTemplateUpload" element={<LeaseTemplateUpload />} />
                <Route path="/Messages" element={<Messages />} />
                <Route path="/LegalCompliance" element={<LegalCompliance />} />
                <Route path="/ArchivedLegalItems" element={<ArchivedLegalItems />} />
                <Route path="/TenantComplaints" element={<TenantComplaints />} />
                <Route path="/DataUpload" element={<DataUpload />} />
                <Route path="/FinanceAccounts" element={<FinanceAccounts />} />
                <Route path="/SupabaseSync" element={<SupabaseSync />} />
                <Route path="/LeaseTemplates" element={<LeaseTemplates />} />
                <Route path="/Buildings" element={<Buildings />} />
                <Route path="/EmployeeDashboard" element={<EmployeeDashboard />} />
                <Route path="/TenantAccounts" element={<TenantAccounts />} />
                <Route path="/AdminDashboard" element={<AdminDashboard />} />
                <Route path="/PropertyDetail" element={<PropertyDetail />} />
                <Route path="/SalePropertyDetail" element={<SalePropertyDetail />} />
                <Route path="/DataDownload" element={<DataDownload />} />
                <Route path="/DataBackup" element={<DataBackup />} />
                <Route path="/BouncedCheques" element={<BouncedCheques />} />
                <Route path="/SalesTransactions" element={<SalesTransactions />} />
                <Route path="/Owners" element={<Owners />} />
                {/* Catch-all: redirect unknown paths to Dashboard */}
                <Route path="*" element={<Navigate to="/Dashboard" replace />} />
            </Routes>
        </Layout>
    );
    
    return (
        <Routes>
            {/* Public routes */}
            {publicRoutes}
            
            {/* All other routes require authentication */}
            <Route path="*" element={<ProtectedRoute>{protectedContent}</ProtectedRoute>} />
        </Routes>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}