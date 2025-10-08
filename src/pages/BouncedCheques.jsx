
import React, { useState, useEffect, useMemo } from 'react';
import { Transaction } from '@/api/entities';
import { Property } from '@/api/entities';
import { Tenant } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import TransactionList from '@/components/transactions/TransactionList';
import { useCurrency } from '@/components/contexts/CurrencyContext';
import { formatCurrency, convertCurrency } from '@/components/utils/currency';
import { useLanguage } from '@/components/contexts/LanguageContext';
import { useToast } from '@/components/ui/use-toast';

export default function BouncedChequesPage() {
    const [bouncedCheques, setBouncedCheques] = useState([]);
    const [properties, setProperties] = useState([]);
    const [tenants, setTenants] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const { globalCurrency } = useCurrency();
    const { t } = useLanguage();
    const { toast } = useToast();

    const loadData = async () => {
        setIsLoading(true);
        try {
            const [transData, propData, tenantData] = await Promise.all([
                Transaction.filter({ status: 'bounced_cheque' }),
                Property.list(),
                Tenant.list(),
            ]);
            setBouncedCheques(transData || []);
            setProperties(propData || []);
            setTenants(tenantData || []);
        } catch (error) {
            console.error("Failed to load bounced cheques:", error);
            toast({ title: t('error'), description: t('failedToLoadBouncedCheques'), variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleDelete = async (id) => {
        if (!confirm(t('confirmDeleteTransaction'))) {
            return;
        }
        try {
            await Transaction.delete(id);
            toast({ title: t("success"), description: t("transactionDeletedSuccessfully") });
            loadData(); // Re-fetch the data to update the list
        } catch (error) {
            console.error("Failed to delete transaction:", error);
            toast({ title: t("error"), description: t("failedToDeleteTransaction"), variant: "destructive" });
        }
    };

    const sortedCheques = useMemo(() => {
        return bouncedCheques.sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [bouncedCheques]);

    return (
        <div className="p-6 md:p-8 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-slate-800 flex items-center gap-3">
                            {t('bouncedCheques')}
                        </h1>
                        <p className="text-slate-600 mt-2">
                            {t('bouncedChequesDescription')}
                        </p>
                    </div>
                    <Link to={createPageUrl('Transactions')}>
                        <Button variant="outline" className="bg-white">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            {t('backToTransactions')}
                        </Button>
                    </Link>
                </div>

                <Card className="bg-white/80 backdrop-blur-sm border-slate-200">
                    <CardHeader>
                        <CardTitle>{t('allBouncedCheques')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <TransactionList
                            transactions={sortedCheques}
                            properties={properties}
                            tenants={tenants}
                            isLoading={isLoading}
                            onEdit={() => { /* Edit is disabled on this page */ }}
                            onDelete={handleDelete}
                            onStatusChange={() => { /* Status change is disabled on this page */ }}
                            globalCurrency={globalCurrency}
                            formatCurrency={formatCurrency}
                            convertCurrency={convertCurrency}
                            selectedTransactions={[]}
                            onSelectTransaction={() => {}}
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
