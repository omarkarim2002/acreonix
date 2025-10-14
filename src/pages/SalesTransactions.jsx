import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Transaction } from "@/api/entities";
import { SaleProperty } from "@/api/entities";
import { SalePropertyOwner } from "@/api/entities";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Plus, RotateCcw, AlertTriangle } from "lucide-react";
import TransactionList from "@/components/transactions/TransactionList";
import TransactionForm from "@/components/transactions/TransactionForm";
import TransactionFilters from "@/components/transactions/TransactionFilters";
import MarkAsPaidModal from "@/components/transactions/MarkAsPaidModal";
import ChequeNumberModal from "@/components/transactions/ChequeNumberModal";
import { useToast } from "@/components/ui/use-toast";
import { AnimatePresence, motion } from "framer-motion";
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCurrency } from "@/components/contexts/CurrencyContext";
import { convertCurrency, formatCurrency } from "@/components/utils/currency";
import { useLanguage } from "@/components/contexts/LanguageContext";

export default function SalesTransactionsPage() {
    const { toast } = useToast();
    const { globalCurrency } = useCurrency();
    const { t } = useLanguage();
    const [transactions, setTransactions] = useState([]);
    const [saleProperties, setSaleProperties] = useState([]);
    const [saleOwners, setSaleOwners] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState(null);
    const [selectedTransactions, setSelectedTransactions] = useState([]);
    const [payingTransaction, setPayingTransaction] = useState(null);
    const [chequeInputTransaction, setChequeInputTransaction] = useState(null);

    const getInitialFilters = useCallback(() => ({
        status: "all",
        type: "all",
        property: "all", // Will be used for sale_property_id
        owner: "all", // Will be used for sale_property_owner_id
        category: "all",
        search: "",
        startDate: "",
        endDate: "",
        amountMin: "",
        amountMax: "",
        paymentMethod: "all"
    }), []);

    const [filters, setFilters] = useState(getInitialFilters);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            setCurrentUser(user);

            const [transData, propData, ownerData] = await Promise.all([
                Transaction.filter({ transaction_context: 'sale' }),
                SaleProperty.list(),
                SalePropertyOwner.list(),
            ]);
            setTransactions(transData || []);
            setSaleProperties(propData || []);
            setSaleOwners(ownerData || []);
        } catch (error) {
            console.error("Failed to load sales data:", error);
            toast({ title: t("error"), description: "Failed to load sales transaction data.", variant: "destructive" });
        }
        setIsLoading(false);
    }, [toast, t]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleEdit = (transaction) => {
        setEditingTransaction(transaction);
        setShowForm(true);
    };

    const handleSubmit = async (data) => {
        try {
            const payload = { ...data, transaction_context: 'sale' };
            if (editingTransaction) {
                await Transaction.update(editingTransaction.id, payload);
                toast({ title: t("success"), description: "Sales transaction updated." });
            } else {
                await Transaction.create(payload);
                toast({ title: t("success"), description: "Sales transaction created." });
            }
            setShowForm(false);
            setEditingTransaction(null);
            loadData();
        } catch (error) {
            console.error("Failed to save sales transaction:", error);
            toast({ title: t("error"), description: "Failed to save sales transaction.", variant: "destructive" });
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
            toast({ title: t("error"), description: "Failed to delete transaction.", variant: "destructive" });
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
            toast({ title: t("success"), description: "Transaction marked as paid." });
            setPayingTransaction(null);
            loadData();
        } catch (error) {
            console.error("Failed to mark as paid:", error);
            toast({ title: t("error"), description: "Failed to update transaction.", variant: "destructive" });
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

    const clearFilters = () => setFilters(getInitialFilters());

    const handleSelectTransaction = (id) => {
        setSelectedTransactions(prev => 
            prev.includes(id) 
                ? prev.filter(tId => tId !== id) 
                : [...prev, id]
        );
    };

    const filteredTransactions = useMemo(() => {
        if (!Array.isArray(saleProperties)) return [];

        const propertyOwnerMap = saleProperties.reduce((acc, p) => {
            if (p && p.id) acc[p.id] = p.sale_property_owner_id;
            return acc;
        }, {});

        const filtered = transactions.filter(t => {
            if (!t) return false;
            
            const statusMatch = filters.status === 'all' || t.status === filters.status;
            const typeMatch = filters.type === 'all' || t.type === filters.type;
            const propertyMatch = filters.property === 'all' || t.sale_property_id === filters.property;
            const ownerMatch = filters.owner === 'all' || propertyOwnerMap[t.sale_property_id] === filters.owner;
            const categoryMatch = filters.category === 'all' || t.category === filters.category;
            const paymentMethodMatch = filters.paymentMethod === 'all' || t.payment_method === filters.paymentMethod;
            
            const dateMatch = (!filters.startDate || new Date(t.date) >= new Date(filters.startDate)) &&
                             (!filters.endDate || new Date(t.date) <= new Date(filters.endDate));
            
            const convertedAmount = convertCurrency(t.amount || 0, t.currency || 'USD', globalCurrency);
            const amountMatch = (!filters.amountMin || (convertedAmount >= parseFloat(filters.amountMin))) &&
                               (!filters.amountMax || (convertedAmount <= parseFloat(filters.amountMax)));
            
            const searchMatch = filters.search === "" || 
                t.description?.toLowerCase().includes(filters.search.toLowerCase()) ||
                t.category?.toLowerCase().includes(filters.search.toLowerCase()) ||
                t.reference_number?.toLowerCase().includes(filters.search.toLowerCase()) ||
                t.notes?.toLowerCase().includes(filters.search.toLowerCase()) ||
                t.amount?.toString().includes(filters.search);

            return statusMatch && typeMatch && propertyMatch && ownerMatch && 
                   categoryMatch && paymentMethodMatch && dateMatch && amountMatch && searchMatch;
        });

        return filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [transactions, filters, saleProperties, globalCurrency]);

    return (
        <div className="p-6 md:p-8 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
                            {t('salesTransactions')}
                        </h1>
                        <p className="text-slate-600 font-medium">
                            Track all your sales-related financial activities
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
                                properties={saleProperties} // Pass sale properties
                                onSubmit={handleSubmit}
                                onCancel={() => {
                                    setShowForm(false);
                                    setEditingTransaction(null);
                                }}
                                isOpen={showForm}
                                context="sale" // New prop to specify context
                            />
                        </motion.div>
                    )}
                </AnimatePresence>

                <Card className="bg-white/80 backdrop-blur-sm border-slate-200">
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <CardTitle>All Sales Transactions</CardTitle>
                            <Button variant="outline" onClick={clearFilters}>
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Clear Filters
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <TransactionFilters 
                            filters={filters}
                            onFiltersChange={setFilters}
                            properties={saleProperties} // Pass sale properties
                            propertyOwners={saleOwners} // Pass sale owners
                        />
                        <TransactionList 
                            transactions={filteredTransactions}
                            properties={saleProperties} // Pass sale properties
                            owners={saleOwners} // Pass sale owners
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
                properties={saleProperties}
            />
            <ChequeNumberModal
                isOpen={!!chequeInputTransaction}
                onClose={() => setChequeInputTransaction(null)}
                onSubmit={handleUpdateChequeNumber}
                transaction={chequeInputTransaction}
            />
        </div>
    );
}