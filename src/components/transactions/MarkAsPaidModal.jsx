import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Loader2, User } from "lucide-react";

export default function MarkAsPaidModal({ isOpen, onClose, onSubmit, transaction, properties, tenants }) {
    const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
    const [chequeNumber, setChequeNumber] = useState('');
    const [selectedTenantId, setSelectedTenantId] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen && transaction) {
            setPaymentMethod(transaction?.payment_method || 'bank_transfer');
            setChequeNumber(transaction?.reference_number || '');
            setSelectedTenantId(transaction?.tenant_id || '');
        }
    }, [isOpen, transaction]);

    if (!isOpen || !transaction) return null;

    // Get property details for tenant filtering
    const property = properties?.find(p => p.id === transaction.property_id);
    const propertyTenants = tenants?.filter(t => t.property_id === transaction.property_id && t.status === 'active') || [];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        // Prepare update data
        const updateData = {
            status: 'completed',
            payment_method: paymentMethod,
            reference_number: paymentMethod === 'cheque' ? chequeNumber : transaction.reference_number || '',
            tenant_id: selectedTenantId || null
        };

        // Update title/description and category if it's expected rent
        if (transaction.category === 'rent_expected') {
            updateData.category = 'rent_received';
            // Update description to change from "Expected" to "Received"
            if (transaction.description && transaction.description.includes('Expected')) {
                updateData.description = transaction.description.replace('Expected', 'Received');
            } else if (transaction.description && transaction.description.includes('expected')) {
                updateData.description = transaction.description.replace('expected', 'received');
            }
        }

        await onSubmit(transaction.id, updateData);
        setIsSubmitting(false);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Mark Transaction as Paid</DialogTitle>
                    <DialogDescription>
                        Confirm payment details for "{transaction.description}".
                        {transaction.category === 'rent_expected' && (
                            <span className="block text-sm text-green-600 mt-1">
                                This will be marked as "Rent Received".
                            </span>
                        )}
                    </DialogDescription>
                </DialogHeader>
                <form id="paid-form" onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div>
                        <Label htmlFor="payment-method">Payment Method *</Label>
                        <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                            <SelectTrigger id="payment-method">
                                <SelectValue placeholder="Select a payment method" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                                <SelectItem value="cheque">Cheque</SelectItem>
                                <SelectItem value="cash">Cash</SelectItem>
                                <SelectItem value="card">Card</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {paymentMethod === 'cheque' && (
                        <div>
                            <Label htmlFor="cheque-number">Cheque Number</Label>
                            <Input
                                id="cheque-number"
                                value={chequeNumber}
                                onChange={(e) => setChequeNumber(e.target.value)}
                                placeholder="Enter cheque number..."
                            />
                            <p className="text-xs text-slate-500 mt-1">You can add this later if you don't have it now.</p>
                        </div>
                    )}

                    {/* Tenant Allocation */}
                    <div>
                        <Label htmlFor="tenant-allocation" className="flex items-center gap-2">
                            <User className="w-4 h-4" />
                            Allocate to Tenant (Optional)
                        </Label>
                        <Select value={selectedTenantId} onValueChange={setSelectedTenantId}>
                            <SelectTrigger id="tenant-allocation">
                                <SelectValue placeholder={
                                    propertyTenants.length === 0 
                                        ? "No active tenants for this property" 
                                        : "Select a tenant..."
                                } />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={null}>None / Not Allocated</SelectItem>
                                {propertyTenants.map(tenant => (
                                    <SelectItem key={tenant.id} value={tenant.id}>
                                        {tenant.name}
                                        {tenant.is_primary_tenant && (
                                            <span className="text-xs text-blue-600 ml-2">(Primary)</span>
                                        )}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {property && (
                            <p className="text-xs text-slate-500 mt-1">
                                Property: {property.name}
                            </p>
                        )}
                    </div>
                </form>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
                    <Button type="submit" form="paid-form" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Confirm Payment
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}