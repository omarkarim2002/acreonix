import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function CommissionSetupModal({ isOpen, onClose, onSubmit, commission, propertyId, managerId }) {
    const [formData, setFormData] = useState({
        fee_type: 'percentage',
        fee_percentage: '',
        fixed_amount: '',
        start_date: format(new Date(), 'yyyy-MM-dd')
    });
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (commission) {
            setFormData({
                fee_type: commission.fee_type || 'percentage',
                fee_percentage: commission.fee_percentage || '',
                fixed_amount: commission.fixed_amount || '',
                start_date: commission.start_date ? format(new Date(commission.start_date), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd')
            });
        } else {
             setFormData({
                fee_type: 'percentage',
                fee_percentage: '',
                fixed_amount: '',
                start_date: format(new Date(), 'yyyy-MM-dd')
            });
        }
    }, [commission, isOpen]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        const dataToSubmit = {
            ...formData,
            property_id: propertyId,
            manager_id: managerId,
            fee_percentage: formData.fee_type === 'percentage' ? parseFloat(formData.fee_percentage) || 0 : null,
            fixed_amount: formData.fee_type === 'fixed' ? parseFloat(formData.fixed_amount) || 0 : null,
        };
        await onSubmit(dataToSubmit);
        setIsLoading(false);
    };

    if (!isOpen) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{commission ? 'Edit' : 'Set'} Management Commission</DialogTitle>
                    <DialogDescription>
                        Define the commission structure for this property manager. This will be used to auto-calculate fees on rent payments.
                    </DialogDescription>
                </DialogHeader>
                <form id="commission-form" onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div>
                        <Label>Fee Type</Label>
                        <RadioGroup 
                            value={formData.fee_type} 
                            onValueChange={(value) => handleChange('fee_type', value)}
                            className="flex gap-4 pt-2"
                        >
                            <Label className="flex items-center space-x-2 cursor-pointer">
                                <RadioGroupItem value="percentage" />
                                <span>Percentage</span>
                            </Label>
                            <Label className="flex items-center space-x-2 cursor-pointer">
                                <RadioGroupItem value="fixed" />
                                <span>Fixed Amount</span>
                            </Label>
                        </RadioGroup>
                    </div>

                    {formData.fee_type === 'percentage' ? (
                        <div>
                            <Label htmlFor="fee_percentage">Fee Percentage (%)</Label>
                            <Input
                                id="fee_percentage"
                                type="number"
                                step="0.01"
                                value={formData.fee_percentage}
                                onChange={(e) => handleChange('fee_percentage', e.target.value)}
                                placeholder="e.g., 10"
                                required
                            />
                        </div>
                    ) : (
                        <div>
                            <Label htmlFor="fixed_amount">Fixed Amount</Label>
                            <Input
                                id="fixed_amount"
                                type="number"
                                step="0.01"
                                value={formData.fixed_amount}
                                onChange={(e) => handleChange('fixed_amount', e.target.value)}
                                placeholder="e.g., 200"
                                required
                            />
                        </div>
                    )}

                    <div>
                        <Label htmlFor="start_date">Agreement Start Date</Label>
                        <Input
                            id="start_date"
                            type="date"
                            value={formData.start_date}
                            onChange={(e) => handleChange('start_date', e.target.value)}
                            required
                        />
                    </div>
                </form>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isLoading}>Cancel</Button>
                    <Button type="submit" form="commission-form" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {commission ? 'Update' : 'Save'} Commission
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}