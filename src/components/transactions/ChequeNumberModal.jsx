import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";

export default function ChequeNumberModal({ isOpen, onClose, onSubmit, transaction }) {
    const [chequeNumber, setChequeNumber] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (transaction) {
            setChequeNumber(transaction.reference_number || '');
        }
    }, [transaction]);

    if (!isOpen || !transaction) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        await onSubmit(transaction.id, { reference_number: chequeNumber });
        setIsSubmitting(false);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Input Cheque Number</DialogTitle>
                    <DialogDescription>
                        Enter the cheque number for the transaction: "{transaction.description}".
                    </DialogDescription>
                </DialogHeader>
                <form id="cheque-form" onSubmit={handleSubmit}>
                    <div className="py-4">
                        <Label htmlFor="cheque-number">Cheque Number</Label>
                        <Input
                            id="cheque-number"
                            value={chequeNumber}
                            onChange={(e) => setChequeNumber(e.target.value)}
                            placeholder="Enter cheque number..."
                        />
                    </div>
                </form>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
                    <Button type="submit" form="cheque-form" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Cheque Number
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}