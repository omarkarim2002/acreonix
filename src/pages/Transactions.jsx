
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Transaction } from "@/api/entities";
import { Property } from "@/api/entities";
import { PropertyOwner } from "@/api/entities";
import { Tenant } from "@/api/entities";
import { ManagementFee } from "@/api/entities";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Plus, RotateCcw, Building2, UserCheck, TrendingUp, AlertTriangle } from "lucide-react";
import TransactionList from "@/components/transactions/TransactionList";
import TransactionForm from "@/components/transactions/TransactionForm";
import TransactionFilters from "@/components/transactions/TransactionFilters";
import MarkAsPaidModal from "@/components/transactions/MarkAsPaidModal";
import ChequeNumberModal from "@/components/transactions/ChequeNumberModal";
import ManagementFeePromptModal from "@/components/transactions/ManagementFeePromptModal";
import { useToast } from "@/components/ui/use-toast";
import { AnimatePresence, motion } from "framer-motion";
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCurrency } from "@/components/contexts/CurrencyContext";
import { convertCurrency, formatCurrency } from "@/components/utils/currency";
import { useLanguage } from "@/components/contexts/LanguageContext";

export default function TransactionsPage() {
    const { toast } = useToast();
    const { globalCurrency } = useCurrency();
    const { t } = useLanguage();
    const [transactions, setTransactions] = useState([]);
    const [properties, setProperties] = useState([]);
    const [owners, setOwners] = useState([]);
    const [tenants, setTenants] = useState([]);
    const [managementFees, setManagementFees] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState(null);
    const [selectedTransactions, setSelectedTransactions] = useState([]);
    const [payingTransaction, setPayingTransaction] = useState(null);
    const [chequeInputTransaction, setChequeInputTransaction] = useState(null);
    const [managementFeePrompt, setManagementFeePrompt] = useState(null);
    const [activeTab, setActiveTab] = useState('all');

    // Memoize getInitialFilters for stability
    const getInitialFilters = useCallback(() => ({
        status: "all",
        type: "all",
        property: "all",
        owner: "all",
        category: "all",
        tenant: "all",
        search: "",
        startDate: "",
        endDate: "",
        amountMin: "",
        amountMax: "",
        paymentMethod: "all"
    }), []);

    const [filters, setFilters] = useState(getInitialFilters);
    const [searchTerm, setSearchTerm] = useState("");

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            setCurrentUser(user);

            const [transData, propData, ownerData, tenantData, managementFeeData] = await Promise.all([
                Transaction.list(),
                Property.list(),
                PropertyOwner.list(),
                Tenant.list(),
                ManagementFee.list(),
            ]);
            setTransactions(transData || []);
            setProperties(propData || []);
            setOwners(ownerData || []);
            setTenants(tenantData || []);
            setManagementFees(managementFeeData || []);
        } catch (error) {
            console.error("Failed to load data:", error);
            toast({ title: t("error"), description: "Failed to load necessary data.", variant: "destructive" });
        }
        setIsLoading(false);
    }, [toast, t]);

    // New useCallback to handle filter initialization with URL parameters
    const getFiltersWithUrlParams = useCallback(() => {
        let currentFilters = getInitialFilters(); // Start with the base initial filters
        const params = new URLSearchParams(window.location.search);
        const propertyIdFromUrl = params.get('property_id');
        const tenantIdFromUrl = params.get('tenant_id');

        let shouldClearUrlParams = false;

        if (propertyIdFromUrl) {
            currentFilters = { ...currentFilters, property: propertyIdFromUrl };
            shouldClearUrlParams = true;
        } else if (tenantIdFromUrl) {
            currentFilters = { ...currentFilters, tenant: tenantIdFromUrl };
            shouldClearUrlParams = true;
        }

        if (shouldClearUrlParams) {
            // Clear the URL parameters after setting the filter
            window.history.replaceState({}, '', createPageUrl('Transactions'));
        }
        return currentFilters;
    }, [getInitialFilters]); // Depends on getInitialFilters stability

    useEffect(() => {
        loadData(); // Always load data on mount

        // Initialize filters and search term based on URL or defaults
        // This ensures URL parameters are respected on initial load without resetting other filters
        setFilters(getFiltersWithUrlParams());
        setSearchTerm(""); // Always reset search term on initial page load
        
        setSelectedTransactions([]); // Clear selected transactions on initial page load
    }, [loadData, getFiltersWithUrlParams]); // getFiltersWithUrlParams is a dependency for correctness, though it's stable.

    const handleEdit = (transaction) => {
        setEditingTransaction(transaction);
        setShowForm(true);
    };

    const handleSubmit = async (data) => {
        try {
            if (editingTransaction) {
                await Transaction.update(editingTransaction.id, data);
                toast({ title: t("success"), description: "Transaction updated successfully." });
            } else {
                await Transaction.create(data);
                toast({ title: t("success"), description: "Transaction created successfully." });
            }
            setShowForm(false);
            setEditingTransaction(null);
            loadData();
        } catch (error) {
            console.error("Failed to save transaction:", error);
            toast({ title: t("error"), description: "Failed to save the transaction.", variant: "destructive" });
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this transaction?")) return;
        try {
            await Transaction.delete(id);
            toast({ title: t("success"), description: "Transaction deleted." });
            loadData();
        } catch (error) {
            console.error("Failed to delete transaction:", error);
            toast({ title: t("error"), description: "Failed to delete the transaction.", variant: "destructive" });
        }
    };

    const handleStatusChange = async (transactionId, newStatus) => {
        if (newStatus === 'completed') {
            const transactionToPay = transactions.find(t => t.id === transactionId);
            setPayingTransaction(transactionToPay);
            return;
        }

        try {
            await Transaction.update(transactionId, { status: newStatus });
            toast({ title: t("success"), description: "Transaction status updated." });
            loadData();
        } catch (error) {
            console.error("Failed to update transaction status:", error);
            toast({ title: t("error"), description: "Failed to update transaction status.", variant: "destructive" });
        }
    };

    const handleMarkAsPaid = async (transactionId, paymentData) => {
        try {
            await Transaction.update(transactionId, paymentData);
            
            const transaction = transactions.find(t => t.id === transactionId);
            const property = properties.find(p => p.id === transaction?.property_id);
            
            if (transaction && property && paymentData.category === 'rent_received') {
                const isManaged = property.created_by_user !== currentUser?.email;
                
                if (isManaged) {
                    const managementFee = managementFees.find(mf => mf.property_id === property.id);
                    
                    if (managementFee) {
                        setManagementFeePrompt({
                            transaction,
                            property,
                            managementFee,
                            paymentData
                        });
                        return;
                    }
                }
            }
            
            const wasExpectedRent = paymentData.category === 'rent_received';
            const successMessage = wasExpectedRent 
                ? "Rent marked as received and transaction updated." 
                : "Transaction marked as paid.";
            
            toast({ title: t("success"), description: successMessage });
            setPayingTransaction(null);
            loadData();
        } catch (error) {
            console.error("Failed to mark as paid:", error);
            toast({ title: t("error"), description: "Failed to update transaction.", variant: "destructive" });
        }
    };

    const handleManagementFeeConfirmation = async (shouldCreateFee, feeDetails = null) => {
        try {
            if (shouldCreateFee && feeDetails) {
                await Transaction.create({
                    property_id: feeDetails.property.id,
                    type: 'income',
                    category: 'management_income',
                    description: `Management Fee - ${feeDetails.transaction.description}`,
                    amount: feeDetails.calculatedFee,
                    date: feeDetails.transaction.date,
                    currency: feeDetails.transaction.currency,
                    status: 'completed',
                    payment_method: feeDetails.paymentData.payment_method,
                    created_by_user: currentUser?.email,
                    has_management_fee: false,
                    management_fee_transaction_id: feeDetails.transaction.id
                });

                await Transaction.update(feeDetails.transaction.id, {
                    has_management_fee: true
                });

                toast({ 
                    title: t("success"), 
                    description: "Rent marked as received and management fee created." 
                });
            } else {
                toast({ 
                    title: t("success"), 
                    description: "Rent marked as received." 
                });
            }

            setManagementFeePrompt(null);
            setPayingTransaction(null);
            loadData();
        } catch (error) {
            console.error("Failed to create management fee:", error);
            toast({ 
                title: t("error"), 
                description: "Failed to create management fee transaction.", 
                variant: "destructive" 
            });
        }
    };
    
    const handleUpdateChequeNumber = async (transactionId, chequeData) => {
        try {
            await Transaction.update(transactionId, chequeData);
            toast({ title: t("success"), description: "Cheque number updated." });
            setChequeInputTransaction(null);
            loadData();
        } catch (error) {
            console.error("Failed to update cheque number:", error);
            toast({ title: t("error"), description: "Failed to update cheque number.", variant: "destructive" });
        }
    };

    const clearFilters = () => {
        setFilters(getInitialFilters());
        setSearchTerm("");
    };

    const handleSelectTransaction = (id) => {
        setSelectedTransactions(prev => 
            prev.includes(id) 
                ? prev.filter(tId => tId !== id) 
                : [...prev, id]
        );
    };

    const categorizedTransactions = useMemo(() => {
        if (!Array.isArray(transactions) || !Array.isArray(properties) || !currentUser) {
            return { personal: [], managed: [], all: [] };
        }

        const personal = [];
        const managed = [];

        transactions.forEach(transaction => {
            const property = properties.find(p => p.id === transaction.property_id);
            if (property) {
                if (property.created_by_user === currentUser.email) {
                    personal.push(transaction);
                } else {
                    managed.push(transaction);
                }
            }
        });

        return {
            personal,
            managed,
            all: transactions
        };
    }, [transactions, properties, currentUser]);

    // Memoized lists for filter dropdowns, restricted to the current user's created items.
    const userFilterProperties = useMemo(() => {
        if (!currentUser || !Array.isArray(properties)) return [];
        return properties.filter(p => p.created_by_user === currentUser.email);
    }, [properties, currentUser]);

    const userFilterOwners = useMemo(() => {
        if (!currentUser || !Array.isArray(owners)) return [];
        return owners.filter(o => o.created_by_user === currentUser.email);
    }, [owners, currentUser]);

    const userFilterTenants = useMemo(() => {
        if (!currentUser || !Array.isArray(tenants)) return [];
        return tenants.filter(t => t.created_by_user === currentUser.email);
    }, [tenants, currentUser]);


    const filteredTransactions = useMemo(() => {
        if (!Array.isArray(properties)) return [];

        const propertyOwnerMap = properties.reduce((acc, p) => {
            if (p && p.id) {
                acc[p.id] = p.owner_id;
            }
            return acc;
        }, {});

        let currentTransactions = [];
        if (activeTab === 'personal') {
            currentTransactions = categorizedTransactions.personal;
        } else if (activeTab === 'managed') {
            currentTransactions = categorizedTransactions.managed;
        } else {
            currentTransactions = categorizedTransactions.all;
        }

        const filtered = currentTransactions.filter(t => {
            if (!t) return false;
            
            const statusMatch = filters.status === 'all' || t.status === filters.status;
            const typeMatch = filters.type === 'all' || t.type === filters.type;
            const propertyMatch = filters.property === 'all' || t.property_id === filters.property;
            const ownerMatch = filters.owner === 'all' || propertyOwnerMap[t.property_id] === filters.owner;
            const categoryMatch = filters.category === 'all' || t.category === filters.category;
            const tenantMatch = filters.tenant === 'all' || t.tenant_id === filters.tenant;
            const paymentMethodMatch = filters.paymentMethod === 'all' || t.payment_method === filters.paymentMethod;
            
            const dateMatch = (!filters.startDate || new Date(t.date) >= new Date(filters.startDate)) &&
                             (!filters.endDate || new Date(t.date) <= new Date(filters.endDate));
            
            const convertedAmount = convertCurrency(t.amount || 0, t.currency || 'USD', globalCurrency);
            const amountMatch = (!filters.amountMin || (convertedAmount >= parseFloat(filters.amountMin))) &&
                               (!filters.amountMax || (convertedAmount <= parseFloat(filters.amountMax)));
            
            const searchQuery = searchTerm === "" ? filters.search : searchTerm; // Prefer searchTerm from input, fallback to filter's search
            const searchMatch = searchQuery === "" || 
                t.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.reference_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.notes?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.amount?.toString().includes(searchQuery);

            return statusMatch && typeMatch && propertyMatch && ownerMatch && 
                   categoryMatch && tenantMatch && paymentMethodMatch && dateMatch && amountMatch && searchMatch;
        });

        return filtered.sort((a, b) => {
            const dateA = new Date(a.date);
            const dateB = new Date(b.date);
            return dateB - dateA;
        });
    }, [categorizedTransactions, filters, searchTerm, properties, globalCurrency, activeTab]);

    const TabButton = ({ tabName, label, count, icon: Icon }) => (
        <button
            onClick={() => setActiveTab(tabName)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === tabName
                    ? 'bg-blue-100 text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
            }`}
        >
            <Icon className="w-4 h-4" />
            {label} ({count})
        </button>
    );

    return (
        <div className="p-6 md:p-8 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
                            {t('transactions')}
                        </h1>
                        <p className="text-slate-600 font-medium">
                            Track all your financial activities
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link to={createPageUrl("BouncedCheques")}>
                            <Button variant="outline" className="bg-white">
                                <AlertTriangle className="w-5 h-5 mr-2 text-blue-600" />
                                {t('viewBouncedCheques')}
                            </Button>
                        </Link>
                        <Button 
                            onClick={() => { setEditingTransaction(null); setShowForm(true); }}
                            className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600 shadow-lg"
                        >
                            <Plus className="w-5 h-5 mr-2" />
                            {t('addTransaction')}
                        </Button>
                    </div>
                </div>

                <AnimatePresence>
                    {showForm && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.2 }}
                        >
                            <TransactionForm
                                transaction={editingTransaction}
                                properties={userFilterProperties}
                                tenants={userFilterTenants}
                                financeAccounts={[]}
                                onSubmit={handleSubmit}
                                onCancel={() => {
                                    setShowForm(false);
                                    setEditingTransaction(null);
                                }}
                                isOpen={showForm}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>

                <Card className="bg-white/80 backdrop-blur-sm border-slate-200">
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <CardTitle>All Transactions</CardTitle>
                            <Button variant="outline" onClick={clearFilters}>
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Clear Filters
                            </Button>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-200">
                            <TabButton 
                                tabName="all" 
                                label="All Transactions" 
                                count={categorizedTransactions.all.length}
                                icon={TrendingUp}
                            />
                            <TabButton 
                                tabName="personal" 
                                label="Personal Income" 
                                count={categorizedTransactions.personal.length}
                                icon={Building2}
                            />
                            <TabButton 
                                tabName="managed" 
                                label="Managed Income" 
                                count={categorizedTransactions.managed.length}
                                icon={UserCheck}
                            />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <TransactionFilters 
                            filters={filters}
                            onFiltersChange={setFilters}
                            properties={userFilterProperties}
                            tenants={userFilterTenants}
                            propertyOwners={userFilterOwners}
                            searchTerm={searchTerm}
                            onSearchTermChange={setSearchTerm}
                        />
                        <TransactionList 
                            transactions={filteredTransactions}
                            properties={properties}
                            owners={owners}
                            tenants={tenants}
                            isLoading={isLoading}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            onStatusChange={handleStatusChange}
                            onInputChequeNumbers={setChequeInputTransaction}
                            selectedTransactions={selectedTransactions}
                            onSelectTransaction={handleSelectTransaction}
                            globalCurrency={globalCurrency}
                            formatCurrency={formatCurrency}
                            convertCurrency={convertCurrency}
                        />
                    </CardContent>
                </Card>
            </div>
            
            <MarkAsPaidModal 
                isOpen={!!payingTransaction}
                onClose={() => setPayingTransaction(null)}
                onSubmit={handleMarkAsPaid}
                transaction={payingTransaction}
                properties={properties}
                tenants={tenants}
            />
            <ChequeNumberModal
                isOpen={!!chequeInputTransaction}
                onClose={() => setChequeInputTransaction(null)}
                onSubmit={handleUpdateChequeNumber}
                transaction={chequeInputTransaction}
            />
            <ManagementFeePromptModal
                isOpen={!!managementFeePrompt}
                onClose={() => setManagementFeePrompt(null)}
                onConfirm={handleManagementFeeConfirmation}
                promptData={managementFeePrompt}
            />
        </div>
    );
}
