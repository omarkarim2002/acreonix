import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Properties from "./Properties";

import Transactions from "./Transactions";

import Reports from "./Reports";

import PropertyOwners from "./PropertyOwners";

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

import PropertySales from "./PropertySales";

import SalesManagers from "./SalesManagers";

import FinanceAccounts from "./FinanceAccounts";

import PrivacyPolicy from "./PrivacyPolicy";

import SupabaseSync from "./SupabaseSync";

import LeaseTemplates from "./LeaseTemplates";

import Buildings from "./Buildings";

import EmployeeLogin from "./EmployeeLogin";

import EmployeeDashboard from "./EmployeeDashboard";

import TenantAccounts from "./TenantAccounts";

import SubscriptionLanding from "./SubscriptionLanding";

import AdminDashboard from "./AdminDashboard";

import PropertyDetail from "./PropertyDetail";

import SalePropertyDetail from "./SalePropertyDetail";

import PublicPropertyView from "./PublicPropertyView";

import SalePropertyOwners from "./SalePropertyOwners";

import DataDownload from "./DataDownload";

import DataBackup from "./DataBackup";

import BouncedCheques from "./BouncedCheques";

import SalesTransactions from "./SalesTransactions";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Properties: Properties,
    
    Transactions: Transactions,
    
    Reports: Reports,
    
    PropertyOwners: PropertyOwners,
    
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
    
    PropertySales: PropertySales,
    
    SalesManagers: SalesManagers,
    
    FinanceAccounts: FinanceAccounts,
    
    PrivacyPolicy: PrivacyPolicy,
    
    SupabaseSync: SupabaseSync,
    
    LeaseTemplates: LeaseTemplates,
    
    Buildings: Buildings,
    
    EmployeeLogin: EmployeeLogin,
    
    EmployeeDashboard: EmployeeDashboard,
    
    TenantAccounts: TenantAccounts,
    
    SubscriptionLanding: SubscriptionLanding,
    
    AdminDashboard: AdminDashboard,
    
    PropertyDetail: PropertyDetail,
    
    SalePropertyDetail: SalePropertyDetail,
    
    PublicPropertyView: PublicPropertyView,
    
    SalePropertyOwners: SalePropertyOwners,
    
    DataDownload: DataDownload,
    
    DataBackup: DataBackup,
    
    BouncedCheques: BouncedCheques,
    
    SalesTransactions: SalesTransactions,
    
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
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Dashboard />} />
                
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/Properties" element={<Properties />} />
                
                <Route path="/Transactions" element={<Transactions />} />
                
                <Route path="/Reports" element={<Reports />} />
                
                <Route path="/PropertyOwners" element={<PropertyOwners />} />
                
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
                
                <Route path="/PropertySales" element={<PropertySales />} />
                
                <Route path="/SalesManagers" element={<SalesManagers />} />
                
                <Route path="/FinanceAccounts" element={<FinanceAccounts />} />
                
                <Route path="/PrivacyPolicy" element={<PrivacyPolicy />} />
                
                <Route path="/SupabaseSync" element={<SupabaseSync />} />
                
                <Route path="/LeaseTemplates" element={<LeaseTemplates />} />
                
                <Route path="/Buildings" element={<Buildings />} />
                
                <Route path="/EmployeeLogin" element={<EmployeeLogin />} />
                
                <Route path="/EmployeeDashboard" element={<EmployeeDashboard />} />
                
                <Route path="/TenantAccounts" element={<TenantAccounts />} />
                
                <Route path="/SubscriptionLanding" element={<SubscriptionLanding />} />
                
                <Route path="/AdminDashboard" element={<AdminDashboard />} />
                
                <Route path="/PropertyDetail" element={<PropertyDetail />} />
                
                <Route path="/SalePropertyDetail" element={<SalePropertyDetail />} />
                
                <Route path="/PublicPropertyView" element={<PublicPropertyView />} />
                
                <Route path="/SalePropertyOwners" element={<SalePropertyOwners />} />
                
                <Route path="/DataDownload" element={<DataDownload />} />
                
                <Route path="/DataBackup" element={<DataBackup />} />
                
                <Route path="/BouncedCheques" element={<BouncedCheques />} />
                
                <Route path="/SalesTransactions" element={<SalesTransactions />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}