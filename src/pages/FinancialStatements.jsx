import React, { useState, useEffect, useMemo } from 'react';
import { FinanceAccount } from '@/api/entities';
import { Transaction } from '@/api/entities';
import { User } from '@/api/entities';
import { Property } from '@/api/entities';
import { Tenant } from '@/api/entities';
import { FinanceAccountShare } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCurrency } from "@/components/contexts/CurrencyContext";
import { convertCurrency, formatCurrency } from "@/components/utils/currency";
import StatementFilters from '@/components/financials/StatementFilters';
import StatementReport from '@/components/financials/StatementReport';
import { FileBarChart, TrendingUp, DollarSign, Building2 } from 'lucide-react';

export default function FinancialStatements() {
  const [allAccounts, setAllAccounts] = useState([]);
  const [allTransactions, setAllTransactions] = useState([]);
  const [allProperties, setAllProperties] = useState([]);
  const [allTenants, setAllTenants] = useState([]);
  const [statements, setStatements] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  
  const { globalCurrency } = useCurrency();
  const [filters, setFilters] = useState({
    source: 'all', // 'all', 'personal', 'managed', 'custom'
    properties: [],
    tenants: [],
    startDate: '',
    endDate: '',
    currency: globalCurrency
  });
  
  useEffect(() => {
    setFilters(prev => ({ ...prev, currency: globalCurrency }));
  }, [globalCurrency]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);

      const [accountsData, transactionsData, propertiesData, tenantsData] = await Promise.all([
        FinanceAccount.list(),
        Transaction.list(),
        Property.list(),
        Tenant.list()
      ]);

      setAllAccounts(accountsData || []);
      setAllTransactions(transactionsData || []);
      setAllProperties(propertiesData || []);
      setAllTenants(tenantsData || []);
    } catch (error) {
      console.error("Error loading financial data:", error);
    }
    setIsLoading(false);
  };
  
  const filteredTransactions = useMemo(() => {
    if (!currentUser) return [];

    return allTransactions.filter(t => {
      // Date filtering
      const transDate = new Date(t.date);
      const start = filters.startDate ? new Date(filters.startDate) : null;
      const end = filters.endDate ? new Date(filters.endDate) : null;
      if (start && transDate < start) return false;
      if (end && transDate > end) return false;

      // Source filtering
      const property = allProperties.find(p => p.id === t.property_id);
      if (!property) return false; // Exclude transactions without a valid property

      switch (filters.source) {
        case 'personal':
          return property.created_by_user === currentUser.email;
        case 'managed':
          return property.created_by_user !== currentUser.email;
        case 'custom':
          const propertyMatch = filters.properties.length > 0 ? filters.properties.includes(t.property_id) : false;
          const tenantMatch = filters.tenants.length > 0 ? filters.tenants.includes(t.tenant_id) : false;
          return (filters.properties.length === 0 && filters.tenants.length === 0) ? true : (propertyMatch || tenantMatch);
        case 'all':
        default:
          return true;
      }
    });
  }, [filters, allTransactions, allProperties, currentUser]);

  const generateStatements = () => {
    if (!allAccounts.length) return;
    setIsGenerating(true);

    const pnl = { revenue: 0, expenses: 0, net_income: 0 };
    const balanceSheet = { assets: 0, liabilities: 0, equity: 0 };

    const accountBalances = allAccounts.reduce((acc, account) => {
      acc[account.id] = 0;
      return acc;
    }, {});

    filteredTransactions.forEach(t => {
      const amount = convertCurrency(t.amount, t.currency, filters.currency);
      const account = allAccounts.find(a => a.id === t.finance_account_id);
      if (account) {
        if (['revenue', 'liability', 'equity'].includes(account.account_type)) {
          accountBalances[t.finance_account_id] += amount;
        } else { // asset or expense
          accountBalances[t.finance_account_id] -= amount;
        }
      }
    });
    
    allAccounts.forEach(account => {
      const balance = accountBalances[account.id] || 0;
      if (account.account_type === 'revenue') pnl.revenue += balance;
      if (account.account_type === 'expense') pnl.expenses += balance;
      if (account.account_type === 'asset') balanceSheet.assets += balance;
      if (account.account_type === 'liability') balanceSheet.liabilities += balance;
      if (account.account_type === 'equity') balanceSheet.equity += balance;
    });

    pnl.net_income = pnl.revenue - pnl.expenses;
    balanceSheet.equity += pnl.net_income; // Retained earnings

    setStatements({ pnl, balanceSheet });
    setIsGenerating(false);
  };
  
  const getReportTitle = () => {
      switch (filters.source) {
          case 'personal': return 'Personal Portfolio';
          case 'managed': return 'Managed Portfolio';
          case 'custom':
              const propNames = filters.properties.map(id => allProperties.find(p => p.id === id)?.name).filter(Boolean);
              const tenantNames = filters.tenants.map(id => allTenants.find(t => t.id === id)?.name).filter(Boolean);
              const parts = [...propNames, ...tenantNames];
              if (parts.length === 0) return 'Custom Selection';
              if (parts.length > 2) return `${parts.slice(0, 2).join(', ')} & ${parts.length - 2} more`;
              return parts.join(' & ');
          case 'all':
          default: return 'All Transactions';
      }
  };

  const getQuickStats = () => {
    const totalTransactions = filteredTransactions.length;
    const totalIncome = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + convertCurrency(t.amount, t.currency, filters.currency), 0);
    const totalExpenses = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + convertCurrency(t.amount, t.currency, filters.currency), 0);
    
    return { totalTransactions, totalIncome, totalExpenses };
  };

  const stats = getQuickStats();

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2 flex items-center gap-3">
              <FileBarChart className="w-8 h-8 text-blue-600" />
              Financial Statements
            </h1>
            <p className="text-slate-600 font-medium">
              Generate comprehensive Profit & Loss and Balance Sheet reports for your portfolio.
            </p>
          </div>
        </div>

        {/* Quick Overview Stats */}
        {!isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-600 rounded-full">
                    <FileBarChart className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-blue-700">Total Transactions</p>
                    <p className="text-2xl font-bold text-blue-900">{stats.totalTransactions}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-600 rounded-full">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-green-700">Total Income</p>
                    <p className="text-2xl font-bold text-green-900">
                      {formatCurrency(stats.totalIncome, filters.currency)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-red-50 to-red-100 border-red-200">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-red-600 rounded-full">
                    <DollarSign className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-red-700">Total Expenses</p>
                    <p className="text-2xl font-bold text-red-900">
                      {formatCurrency(stats.totalExpenses, filters.currency)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Filter Configuration */}
        <Card className="bg-white/90 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl text-slate-800 flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              Report Configuration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <StatementFilters 
              filters={filters}
              setFilters={setFilters}
              properties={allProperties}
              tenants={allTenants}
              globalCurrency={globalCurrency}
              onGenerate={generateStatements}
              isLoading={isLoading}
            />
          </CardContent>
        </Card>

        {/* Loading State */}
        {isGenerating && (
          <Card className="bg-white/90 backdrop-blur-sm border-slate-200 shadow-lg">
            <CardContent className="p-8">
              <div className="flex items-center justify-center space-x-3">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <p className="text-slate-600 font-medium">Generating financial statements...</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Generated Report */}
        {statements && !isGenerating && (
          <StatementReport 
            statements={statements} 
            filters={filters}
            reportTitle={getReportTitle()}
            currency={filters.currency}
            propertyData={allProperties}
            tenantData={allTenants}
          />
        )}

        {/* Empty State */}
        {isLoading && !statements && (
          <Card className="bg-white/90 backdrop-blur-sm border-slate-200 shadow-lg">
            <CardContent className="p-8">
              <div className="flex items-center justify-center space-x-3">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-slate-400"></div>
                <p className="text-slate-600 font-medium">Loading financial data...</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}