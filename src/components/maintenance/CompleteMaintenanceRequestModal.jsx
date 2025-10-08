import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckSquare } from 'lucide-react';

export default function CompleteMaintenanceRequestModal({ request, financeAccounts, onSubmit, onCancel }) {
  const [actualCost, setActualCost] = useState(request.actual_cost || '');
  const [transactionType, setTransactionType] = useState('property');
  const [financeAccountId, setFinanceAccountId] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!actualCost || parseFloat(actualCost) <= 0) {
      setError('Please enter a valid actual cost.');
      return;
    }
    setError('');
    onSubmit({
      actual_cost: actualCost,
      transaction_type: transactionType,
      finance_account_id: financeAccountId
    });
  };

  const expenseAccounts = financeAccounts.filter(acc => 
    ['expense', 'asset', 'liability'].includes(acc.account_type)
  );

  return (
    <Dialog open={true} onOpenChange={onCancel}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-green-600" />
            Complete Maintenance Request
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <p className="text-sm text-slate-600">
            To complete the request for <span className="font-semibold">"{request.title}"</span>, please provide the final cost and confirm how to log the transaction.
          </p>

          <div className="space-y-2">
            <Label htmlFor="actual_cost">Actual Cost ({request.currency}) *</Label>
            <Input
              id="actual_cost"
              type="number"
              value={actualCost}
              onChange={(e) => setActualCost(e.target.value)}
              placeholder="0.00"
              required
            />
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="transaction_type">Log Transaction As *</Label>
            <Select value={transactionType} onValueChange={setTransactionType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="property">Property Expense</SelectItem>
                <SelectItem value="management">Management Expense</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="finance_account_id">Link to Finance Account (Optional)</Label>
            <Select value={financeAccountId} onValueChange={setFinanceAccountId}>
              <SelectTrigger>
                <SelectValue placeholder="Select an account" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>None</SelectItem>
                {expenseAccounts.map(acc => (
                  <SelectItem key={acc.id} value={acc.id}>
                    {acc.account_number} - {acc.account_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit">
              Complete & Log Transaction
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}