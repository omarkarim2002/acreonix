import React, { useState } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { formatCurrency } from "@/components/utils/currency";

export default function RentChangeConfirmationModal({ isOpen, onConfirm, onClose, oldRent, newRent, currency }) {
    const [isLoading, setIsLoading] = useState(null); // Can be 'all', 'upcoming', 'none'

    const handleConfirm = async (updateType) => {
        setIsLoading(updateType);
        await onConfirm(updateType);
        // The parent component will handle closing the modal and resetting state
    };

    if (!isOpen) return null;
    
    const oldMonthly = oldRent / 12;
    const newMonthly = newRent / 12;

    return (
        <AlertDialog open={isOpen} onOpenChange={onClose}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Rent Amount Changed</AlertDialogTitle>
                    <AlertDialogDescription>
                        You have changed the monthly rent from{' '}
                        <strong className="text-slate-800">{formatCurrency(oldMonthly, currency)}</strong> to{' '}
                        <strong className="text-slate-800">{formatCurrency(newMonthly, currency)}</strong>.
                        <br/>
                        How should this update affect existing rent transactions?
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="flex flex-col sm:flex-row gap-2 pt-4">
                    <Button 
                        variant="outline" 
                        onClick={() => handleConfirm('none')} 
                        disabled={!!isLoading}
                        className="w-full sm:w-auto"
                    >
                        {isLoading === 'none' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Don't Update
                    </Button>
                    <Button 
                        variant="outline" 
                        onClick={() => handleConfirm('upcoming')} 
                        disabled={!!isLoading}
                        className="w-full sm:w-auto"
                    >
                        {isLoading === 'upcoming' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Update Upcoming Only
                    </Button>
                    <Button 
                        onClick={() => handleConfirm('all')} 
                        disabled={!!isLoading}
                        className="w-full sm:w-auto"
                    >
                        {isLoading === 'all' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Update All
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}