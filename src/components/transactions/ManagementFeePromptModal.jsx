import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building2, DollarSign, Percent, Calculator } from 'lucide-react';
import { formatCurrency } from '@/components/utils/currency';

export default function ManagementFeePromptModal({ isOpen, onClose, onConfirm, promptData }) {
    if (!isOpen || !promptData) return null;

    const { transaction, property, managementFee, paymentData } = promptData;
    
    // Calculate the management fee amount
    const rentAmount = transaction.amount;
    const feePercentage = managementFee.fee_percentage;
    const calculatedFee = managementFee.fee_type === 'fixed' 
        ? managementFee.fixed_amount 
        : (rentAmount * feePercentage) / 100;

    const handleConfirm = (shouldCreate) => {
        onConfirm(shouldCreate, {
            transaction,
            property,
            managementFee,
            paymentData,
            calculatedFee
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Calculator className="w-5 h-5 text-blue-600" />
                        Create Management Fee?
                    </DialogTitle>
                    <DialogDescription>
                        This rent payment is for a managed property. Would you like to automatically create a management fee transaction?
                    </DialogDescription>
                </DialogHeader>

                <div className="py-4 space-y-4">
                    <div className="bg-slate-50 p-4 rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-600">Property:</span>
                            <div className="flex items-center gap-1">
                                <Building2 className="w-4 h-4 text-slate-500" />
                                <span className="font-medium">{property.name}</span>
                            </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-600">Rent Amount:</span>
                            <div className="flex items-center gap-1">
                                <DollarSign className="w-4 h-4 text-green-600" />
                                <span className="font-medium text-green-600">
                                    {formatCurrency(rentAmount, transaction.currency)}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-600">Management Fee:</span>
                            <div className="flex items-center gap-1">
                                {managementFee.fee_type === 'percentage' ? (
                                    <>
                                        <Percent className="w-4 h-4 text-blue-600" />
                                        <span className="text-sm text-slate-500">{feePercentage}% = </span>
                                    </>
                                ) : (
                                    <span className="text-sm text-slate-500">Fixed = </span>
                                )}
                                <span className="font-medium text-blue-600">
                                    {formatCurrency(calculatedFee, transaction.currency)}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="text-xs text-slate-500 bg-blue-50 p-3 rounded-lg">
                        <strong>Note:</strong> The management fee transaction will be created as "Management Income" 
                        with the same date and payment method as the rent payment.
                    </div>
                </div>

                <DialogFooter className="flex flex-col sm:flex-row gap-2">
                    <Button 
                        variant="outline" 
                        onClick={() => handleConfirm(false)}
                        className="w-full sm:w-auto"
                    >
                        Skip Fee Creation
                    </Button>
                    <Button 
                        onClick={() => handleConfirm(true)}
                        className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
                    >
                        Create Management Fee
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}