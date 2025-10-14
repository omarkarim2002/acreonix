
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Loader2, Upload, X, File as FileIcon } from "lucide-react";
import { format } from "date-fns";
import { UploadFile } from '@/api/integrations';

export default function MarkAsSoldModal({ isOpen, onClose, property, offer, onSubmit }) {
    const [saleDetails, setSaleDetails] = useState({
        sold_price: '',
        sold_date: new Date().toISOString().split('T')[0],
        final_buyer_name: '',
        currency: 'USD',
        payment_method: 'bank_transfer',
        transaction_status: 'completed',
        cheque_due_date: '',
        reference_number: '',
        notes: '',
        attachments: [],
    });
    const [isUploading, setIsUploading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (property) {
            let details = {
                ...saleDetails,
                sold_price: property.listing_price || '',
                currency: property.currency || 'USD',
                sold_date: new Date().toISOString().split('T')[0],
                final_buyer_name: '',
                attachments: [],
                payment_method: 'bank_transfer',
                transaction_status: 'completed',
            };

            if (offer) {
                details.sold_price = offer.offer_amount || details.sold_price;
                details.final_buyer_name = offer.buyer_name || details.final_buyer_name;
            }

            setSaleDetails(details);
        }
    }, [property, offer, isOpen]);

    if (!isOpen || !property) return null;

    const handleChange = (field, value) => {
        setSaleDetails(prev => {
            const newState = { ...prev, [field]: value };
            if (field === 'payment_method') {
                newState.transaction_status = value === 'cheque' ? 'cheque_pending' : 'completed';
            }
            return newState;
        });
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const { file_url } = await UploadFile({ file });
            handleChange('attachments', [...saleDetails.attachments, { name: file.name, url: file_url, type: file.type }]);
        } catch (error) {
            console.error("File upload failed", error);
            alert('File upload failed. Please try again.');
        } finally {
            setIsUploading(false);
        }
    };
    
    const removeAttachment = (index) => {
        handleChange('attachments', saleDetails.attachments.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        await onSubmit(saleDetails);
        setIsSubmitting(false);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Mark Property as Sold: {property.name}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6 max-h-[80vh] overflow-y-auto p-1 pr-6">
                    {/* Sale Details */}
                    <fieldset className="space-y-4 border-t pt-4">
                        <legend className="text-lg font-semibold text-slate-700 -ml-1">Sale Details</legend>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="final_buyer_name">Buyer's Name</Label>
                                <Input id="final_buyer_name" value={saleDetails.final_buyer_name} onChange={e => handleChange('final_buyer_name', e.target.value)} placeholder="John Doe" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="sold_date">Date of Sale *</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" className="w-full justify-start text-left font-normal">
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {saleDetails.sold_date ? format(new Date(saleDetails.sold_date + 'T00:00:00'), 'PPP') : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={new Date(saleDetails.sold_date + 'T00:00:00')} onSelect={d => handleChange('sold_date', format(d, 'yyyy-MM-dd'))} initialFocus /></PopoverContent>
                                </Popover>
                            </div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="sold_price">Selling Price *</Label>
                                <Input id="sold_price" type="number" value={saleDetails.sold_price} onChange={e => handleChange('sold_price', e.target.value)} required placeholder="500000" />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="currency">Currency</Label>
                                <Select value={saleDetails.currency} onValueChange={(v) => handleChange('currency', v)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="USD">USD ($)</SelectItem>
                                        <SelectItem value="GBP">GBP (£)</SelectItem>
                                        <SelectItem value="EUR">EUR (€)</SelectItem>
                                        <SelectItem value="AED">AED (د.إ)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </fieldset>

                    {/* Transaction Details */}
                    <fieldset className="space-y-4 border-t pt-4">
                        <legend className="text-lg font-semibold text-slate-700 -ml-1">Transaction Details</legend>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="payment_method">Payment Method</Label>
                                <Select value={saleDetails.payment_method} onValueChange={(v) => handleChange('payment_method', v)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                                        <SelectItem value="cheque">Cheque</SelectItem>
                                        <SelectItem value="cash">Cash</SelectItem>
                                        <SelectItem value="card">Card</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="transaction_status">Transaction Status</Label>
                                <Select value={saleDetails.transaction_status} onValueChange={(v) => handleChange('transaction_status', v)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="cheque_pending">Cheque Pending</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                         {saleDetails.payment_method === 'cheque' && (
                            <div className="space-y-2">
                                <Label htmlFor="cheque_due_date">Cheque Clearance Date</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" className="w-full justify-start text-left font-normal">
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {saleDetails.cheque_due_date ? format(new Date(saleDetails.cheque_due_date + 'T00:00:00'), 'PPP') : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={saleDetails.cheque_due_date ? new Date(saleDetails.cheque_due_date + 'T00:00:00'): undefined} onSelect={d => handleChange('cheque_due_date', d ? format(d, 'yyyy-MM-dd') : '')} initialFocus /></PopoverContent>
                                </Popover>
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="reference_number">Reference Number</Label>
                            <Input id="reference_number" value={saleDetails.reference_number} onChange={e => handleChange('reference_number', e.target.value)} placeholder="e.g., Mortgage ID, Cheque #" />
                        </div>
                    </fieldset>

                    {/* Attachments */}
                    <fieldset className="space-y-4 border-t pt-4">
                        <legend className="text-lg font-semibold text-slate-700 -ml-1">Attachments</legend>
                        <div className="space-y-2">
                             <Label htmlFor="attachments">Upload Documents (ID, Contract, etc.)</Label>
                             <div className="flex items-center gap-2">
                                <Input id="attachments" type="file" onChange={handleFileChange} className="flex-1" disabled={isUploading} />
                                {isUploading && <Loader2 className="w-5 h-5 animate-spin" />}
                             </div>
                        </div>
                        {saleDetails.attachments.length > 0 && (
                            <div className="space-y-2">
                                {saleDetails.attachments.map((file, index) => (
                                    <div key={index} className="flex items-center justify-between bg-slate-50 p-2 rounded-md border">
                                        <div className="flex items-center gap-2 text-sm">
                                            <FileIcon className="w-4 h-4 text-slate-500"/>
                                            <a href={file.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{file.name}</a>
                                        </div>
                                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeAttachment(index)}><X className="w-4 h-4"/></Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </fieldset>

                    <DialogFooter className="pt-6">
                        <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting || !saleDetails.sold_price}>
                            {isSubmitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Finalizing...</> : 'Confirm Sale & Create Transaction'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
