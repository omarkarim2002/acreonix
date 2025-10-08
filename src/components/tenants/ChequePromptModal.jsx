import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Check, X, Calendar } from 'lucide-react';
import { format, addMonths } from 'date-fns';

export default function ChequePromptModal({ tenant, transactions, onConfirm, onCancel }) {
  const [chequesReceived, setChequesReceived] = useState(null);
  const [chequeNumbers, setChequeNumbers] = useState({});
  const [notes, setNotes] = useState('');

  if (!tenant || !transactions) return null;

  const rentTransactions = transactions.filter(t => 
    t.tenant_id === tenant.id && 
    t.category === 'rent_expected' && 
    t.payment_method === 'cheque'
  ).sort((a, b) => new Date(a.date) - new Date(b.date));

  const handleChequeNumberChange = (transactionId, value) => {
    setChequeNumbers(prev => ({ ...prev, [transactionId]: value }));
  };

  const handleConfirm = () => {
    onConfirm({
      chequesReceived,
      chequeNumbers,
      notes,
      transactions: rentTransactions
    });
  };

  return (
    <Dialog open={true} onOpenChange={onCancel}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-slate-800 flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-amber-500" />
            Cheque Payment Setup - {tenant.name}
          </DialogTitle>
        </DialogHeader>

        <div className="py-4 space-y-6">
          {/* Question */}
          <Card className="bg-amber-50 border-amber-200">
            <CardContent className="p-4">
              <h3 className="font-semibold text-amber-800 mb-2">
                Have you received the cheques for this tenant's rent payments?
              </h3>
              <p className="text-sm text-amber-700 mb-4">
                We found {rentTransactions.length} rent payments scheduled. If you've received the cheques, 
                you can enter the cheque numbers now. Otherwise, you can add them later.
              </p>
              <div className="flex gap-4">
                <Button
                  variant={chequesReceived === true ? "default" : "outline"}
                  onClick={() => setChequesReceived(true)}
                  className="flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  Yes, I have the cheques
                </Button>
                <Button
                  variant={chequesReceived === false ? "default" : "outline"}
                  onClick={() => setChequesReceived(false)}
                  className="flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  No, I'll add them later
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Cheque Details */}
          {chequesReceived === true && (
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Enter Cheque Numbers
                </h3>
                <div className="space-y-4">
                  {rentTransactions.map((transaction, index) => (
                    <div key={transaction.id} className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-slate-800">
                          Due: {format(new Date(transaction.date), 'MMM d, yyyy')}
                        </p>
                        <p className="text-sm text-slate-600">
                          Amount: {transaction.currency} {transaction.amount}
                        </p>
                      </div>
                      <div className="flex-1">
                        <Input
                          placeholder="Cheque number (optional)"
                          value={chequeNumbers[transaction.id] || ''}
                          onChange={(e) => handleChequeNumberChange(transaction.id, e.target.value)}
                          className="w-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-4">
                  <Label htmlFor="notes">Additional Notes</Label>
                  <Textarea
                    id="notes"
                    placeholder="Any additional notes about the cheques..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Summary */}
          {chequesReceived !== null && (
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <h3 className="font-semibold text-blue-800 mb-2">What happens next?</h3>
                <ul className="text-sm text-blue-700 space-y-1">
                  {chequesReceived ? (
                    <>
                      <li>• All {rentTransactions.length} rent transactions will be created</li>
                      <li>• Cheque numbers will be added where provided</li>
                      <li>• You can mark payments as received when cheques clear</li>
                      <li>• Missing cheque numbers can be added later</li>
                    </>
                  ) : (
                    <>
                      <li>• All {rentTransactions.length} rent transactions will be created</li>
                      <li>• "Input Cheque Numbers" button will be available on each transaction</li>
                      <li>• You can add cheque details when you receive them</li>
                      <li>• Calendar reminders will be set for all due dates</li>
                    </>
                  )}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button 
            onClick={handleConfirm}
            disabled={chequesReceived === null}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}