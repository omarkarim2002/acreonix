
import React, { useState, useEffect } from "react";
import { FinanceAccount } from "@/api/entities";
import { Transaction } from "@/api/entities";
import { User } from "@/api/entities";
import { FinanceAccountShare } from "@/api/entities";
import { Message } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, CreditCard, Search, Filter, Share2, Star } from "lucide-react";
import { AnimatePresence } from "framer-motion";

import FinanceAccountForm from "../components/finance-accounts/FinanceAccountForm";
import FinanceAccountCard from "../components/finance-accounts/FinanceAccountCard";
import AccountDetailsModal from "../components/finance-accounts/AccountDetailsModal";
import ShareFinanceAccountDialog from "../components/finance-accounts/ShareFinanceAccountDialog";
import { useCurrency } from "@/components/contexts/CurrencyContext";
import { convertCurrency, formatCurrency } from "@/components/utils/currency";

export default function FinanceAccounts() {
  const [financeAccounts, setFinanceAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [shares, setShares] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [viewingAccount, setViewingAccount] = useState(null);
  const [sharingAccount, setSharingAccount] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    accountType: 'all',
    isActive: 'all'
  });
  const [activeTab, setActiveTab] = useState('my_accounts');
  const [isLoading, setIsLoading] = useState(true);

  const { globalCurrency } = useCurrency();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const userEmail = user.email;

      const [accountsData, transactionsData, sharesData] = await Promise.all([
        FinanceAccount.list(),
        Transaction.filter({ created_by: userEmail }), // Changed from created_by_user
        FinanceAccountShare.list()
      ]);

      const ownAccounts = accountsData.filter(acc => acc.created_by === userEmail); // Changed from created_by_user
      const acceptedShares = sharesData.filter(s => s.shared_with_email === userEmail && s.status === 'accepted');
      const sharedAccountIds = acceptedShares.map(s => s.finance_account_id);
      const sharedAccounts = accountsData.filter(acc => sharedAccountIds.includes(acc.id));
      
      const userVisibleAccounts = [...ownAccounts, ...sharedAccounts].filter((acc, index, arr) =>
        arr.findIndex(a => a.id === acc.id) === index
      );

      setFinanceAccounts(userVisibleAccounts);
      setTransactions(transactionsData || []);
      setShares(sharesData || []);
    } catch (error) {
      console.error("Error loading finance accounts data:", error);
      setFinanceAccounts([]);
      setTransactions([]);
      setShares([]);
    }
    setIsLoading(false);
  };
  
  const handleShare = async (shareData) => {
    try {
        const createdShare = await FinanceAccountShare.create({
            ...shareData,
            shared_by_email: currentUser?.email,
            shared_date: new Date().toISOString().split('T')[0],
        });

        const account = financeAccounts.find(a => a.id === shareData.finance_account_id);
        const messageContent = `${currentUser?.full_name || currentUser?.email} has invited you to collaborate on the finance account "${account?.account_name}".

Account Details:
- Account Number: ${account?.account_number}
- Account Type: ${account?.account_type}
- Permission Level: ${shareData.permission_level}

${shareData.permission_level === 'view' ? 'You will be able to view account details and transactions.' : 'You will be able to view and edit account details.'}

Please respond to this invitation below.`;

        await Message.create({
            sender_email: currentUser?.email,
            recipient_email: shareData.shared_with_email,
            sender_type: 'user',
            recipient_type: 'user',
            subject: `Finance Account Share Invitation: ${account?.account_name || 'Finance Account'}`,
            content: messageContent,
            message_type: 'notification',
            related_entity_type: 'finance_account_share',
            related_entity_id: createdShare.id,
            is_read: false
        });
      
      setSharingAccount(null);
      alert('Share invitation sent successfully!');
    } catch (error) {
      console.error("Error sharing finance account:", error);
      alert('Failed to send share invitation. Please try again.');
    }
  };

  const getAccountAccess = (account) => {
    if (!currentUser) return { type: 'unknown', label: 'Unknown', canEdit: false };

    if (account.created_by === currentUser.email) { // Changed from created_by_user
      return { type: 'owner', label: 'Owner', canEdit: true };
    }
    
    const share = shares.find(s => s.finance_account_id === account.id && s.shared_with_email === currentUser.email && s.status === 'accepted');
    if (share) {
      return { 
        type: 'shared', 
        label: `Shared (${share.permission_level})`,
        canEdit: share.permission_level === 'edit'
      };
    }
    
    return { type: 'unknown', label: 'Unknown', canEdit: false };
  };

  const handleSubmit = async (accountData) => {
    try {
      // Removed `dataWithUser` and `created_by_user` assignment, assuming API handles user assignment or `accountData` contains `created_by`
      if (editingAccount) {
        await FinanceAccount.update(editingAccount.id, accountData);
      } else {
        await FinanceAccount.create(accountData);
      }
      setShowForm(false);
      setEditingAccount(null);
      loadData();
    } catch (error) {
      console.error("Error saving account:", error);
    }
  };

  const handleEdit = (account) => {
    setEditingAccount(account);
    setShowForm(true);
  };

  const handleDelete = async (accountId) => {
    const associatedTransactions = transactions.filter(t => t.finance_account_id === accountId);
    if (associatedTransactions.length > 0) {
      alert(`Cannot delete this account. It has ${associatedTransactions.length} associated transaction(s).`);
      return;
    }

    if (window.confirm("Are you sure you want to delete this account? This action cannot be undone.")) {
      try {
        await FinanceAccount.delete(accountId);
        loadData();
      } catch (error) {
        console.error("Error deleting account:", error);
      }
    }
  };

  const handleView = (account) => {
    setViewingAccount(account);
  };

  const getAccountBalance = (accountId) => {
    return transactions
      .filter(t => t.finance_account_id === accountId && t.status !== 'cheque_pending')
      .reduce((sum, t) => {
        const amountInGlobalCurrency = convertCurrency(t.amount, t.currency, globalCurrency);
        return t.type === 'income' ? sum + amountInGlobalCurrency : sum - amountInGlobalCurrency;
      }, 0);
  };

  const filteredAccounts = (() => {
    let baseAccounts = [];
    if (activeTab === 'my_accounts') {
      baseAccounts = financeAccounts.filter(acc => acc.created_by === currentUser?.email); // Changed from created_by_user
    } else if (activeTab === 'shared_accounts') {
      const sharedWithMeAccountIds = shares.filter(s => s.shared_with_email === currentUser?.email && s.status === 'accepted').map(s => s.finance_account_id);
      baseAccounts = financeAccounts.filter(acc => sharedWithMeAccountIds.includes(acc.id));
    }

    return baseAccounts.filter(account => {
      const matchesSearch = !searchQuery || 
        account.account_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        account.account_number?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType = filters.accountType === 'all' || account.account_type === filters.accountType;
      const matchesActive = filters.isActive === 'all' || 
                            (filters.isActive === 'active' && account.is_active) || 
                            (filters.isActive === 'inactive' && !account.is_active);

      return matchesSearch && matchesType && matchesActive;
    });
  })();

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
                  Finance Accounts
                </h1>
                <p className="text-slate-600 font-medium">
                  Manage your chart of accounts for detailed financial tracking
                </p>
              </div>
              {activeTab === 'my_accounts' && (
                <Button 
                  onClick={() => setShowForm(true)}
                  className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600 shadow-lg"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add Account
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 border-b border-gray-200">
              <Button
                variant="ghost"
                className={`flex items-center gap-2 pb-3 rounded-none border-b-2 ${activeTab === 'my_accounts' ? 'border-slate-700 text-slate-700 font-semibold' : 'border-transparent text-slate-500'}`}
                onClick={() => setActiveTab('my_accounts')}
              >
                <CreditCard className="w-5 h-5" />
                My Accounts
              </Button>
              <Button
                variant="ghost"
                className={`flex items-center gap-2 pb-3 rounded-none border-b-2 ${activeTab === 'shared_accounts' ? 'border-slate-700 text-slate-700 font-semibold' : 'border-transparent text-slate-500'}`}
                onClick={() => setActiveTab('shared_accounts')}
              >
                <Share2 className="w-5 h-5" />
                Shared With Me
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Filters and Search */}
        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <Input
              placeholder="Search by account name or number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div>
            <Select value={filters.accountType} onValueChange={(value) => setFilters(prev => ({...prev, accountType: value}))}>
              <SelectTrigger>
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-slate-500" />
                  <SelectValue placeholder="Filter by type" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="asset">Asset</SelectItem>
                <SelectItem value="liability">Liability</SelectItem>
                <SelectItem value="equity">Equity</SelectItem>
                <SelectItem value="revenue">Revenue</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Select value={filters.isActive} onValueChange={(value) => setFilters(prev => ({...prev, isActive: value}))}>
              <SelectTrigger>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-slate-500" />
                  <SelectValue placeholder="Filter by status" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Form */}
        <AnimatePresence>
          {showForm && (
            <FinanceAccountForm
              account={editingAccount}
              accounts={financeAccounts}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingAccount(null);
              }}
            />
          )}
        </AnimatePresence>

        {/* Account Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="h-48 bg-slate-200 animate-pulse rounded-xl"></div>
            ))
          ) : filteredAccounts.length > 0 ? (
            filteredAccounts.map((account) => (
              <FinanceAccountCard
                key={account.id}
                account={account}
                balance={getAccountBalance(account.id)}
                onEdit={() => handleEdit(account)}
                onDelete={() => handleDelete(account.id)}
                onView={() => handleView(account)}
                onShare={() => setSharingAccount(account)}
                access={getAccountAccess(account)}
                globalCurrency={globalCurrency}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <h3 className="text-xl font-semibold text-slate-600">No accounts found</h3>
              <p className="text-slate-500">
                {searchQuery || filters.accountType !== 'all' || filters.isActive !== 'all' || activeTab !== 'my_accounts' ? 'Try adjusting your filters or switching tabs' : 'Add your first finance account to get started'}
              </p>
            </div>
          )}
        </div>

        {/* Modals */}
        <AnimatePresence>
          {viewingAccount && (
            <AccountDetailsModal
              account={viewingAccount}
              transactions={transactions.filter(t => t.finance_account_id === viewingAccount.id)}
              onClose={() => setViewingAccount(null)}
              globalCurrency={globalCurrency}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {sharingAccount && (
            <ShareFinanceAccountDialog
              account={sharingAccount}
              onShare={handleShare}
              onCancel={() => setSharingAccount(null)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
