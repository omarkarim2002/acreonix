import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Transaction } from '@/api/entities';
import { Property } from '@/api/entities';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BookOpen, ArrowUpCircle, ArrowDownCircle, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { formatCurrency, convertCurrency } from "@/components/utils/currency";

export default function AccountDetailsModal({ account, onClose, globalCurrency }) {
  const [transactions, setTransactions] = useState([]);
  const [properties, setProperties] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (account) {
      loadTransactions();
    }
  }, [account]);

  const loadTransactions = async () => {
    setIsLoading(true);
    try {
      const [transData, propsData] = await Promise.all([
        Transaction.filter({ finance_account_id: account.id }),
        Property.list()
      ]);

      // Create a map of property IDs to names for quick lookup
      const propertyMap = propsData.reduce((map, prop) => {
        map[prop.id] = prop.name;
        return map;
      }, {});
      setProperties(propertyMap);

      // Filter out uncleared cheques
      const clearedTransactions = transData.filter(t => t.status !== 'cheque_pending');
      setTransactions(clearedTransactions);

    } catch (error) {
      console.error("Error loading transactions for account:", error);
      setTransactions([]);
    }
    setIsLoading(false);
  };

  const calculateBalance = () => {
    return transactions.reduce((balance, t) => {
      const amountInGlobal = convertCurrency(t.amount, t.currency, globalCurrency);
      if (t.type === 'income') {
        return balance + amountInGlobal;
      } else if (t.type === 'expense') {
        return balance - amountInGlobal;
      }
      return balance;
    }, 0);
  };
  
  const totalBalance = calculateBalance();

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-slate-800 flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-slate-600" />
            {account.account_name}
          </DialogTitle>
          <DialogDescription className="flex items-center gap-2 text-base text-slate-500 pt-1">
            Account #{account.account_number}
            <Badge variant="outline" className="capitalize">{account.account_type}</Badge>
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4 max-h-[70vh] overflow-y-auto pr-2">
            <div className="p-4 bg-slate-50 rounded-lg flex justify-between items-center">
                <span className="font-medium text-slate-700">Current Balance:</span>
                <span className={`text-xl font-bold ${totalBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(totalBalance, globalCurrency)}
                </span>
            </div>
            
            {isLoading ? (
                <div className="flex justify-center items-center h-40">
                    <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
                </div>
            ) : transactions.length === 0 ? (
                <div className="text-center text-slate-500 py-10">
                    No cleared transactions found for this account.
                </div>
            ) : (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Property</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {transactions.map(t => (
                            <TableRow key={t.id}>
                                <TableCell>{format(new Date(t.date), 'MMM d, yyyy')}</TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        {t.type === 'income' ? 
                                            <ArrowUpCircle className="w-4 h-4 text-green-500" /> : 
                                            <ArrowDownCircle className="w-4 h-4 text-red-500" />
                                        }
                                        <span>{t.description || t.category}</span>
                                    </div>
                                </TableCell>
                                <TableCell>{properties[t.property_id] || 'N/A'}</TableCell>
                                <TableCell className={`text-right font-medium ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                    {t.type === 'expense' && '-'}{formatCurrency(convertCurrency(t.amount, t.currency, globalCurrency), globalCurrency)}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            )}
        </div>
      </DialogContent>
    </Dialog>
  );
}