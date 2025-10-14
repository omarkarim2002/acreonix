
import React, { useState, useEffect, useCallback } from 'react';
import { SaleOffer } from '@/api/entities';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Plus, Trash2, Handshake, Loader2, X } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";

export default function PropertyOffersModal({ property, isOpen, onClose, onAcceptOffer, globalCurrency, formatCurrency }) {
    const [offers, setOffers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [newOffer, setNewOffer] = useState({
        buyer_name: '',
        offer_amount: '',
        offer_date: new Date(),
        notes: ''
    });
    const { toast } = useToast();

    const loadOffers = useCallback(async () => {
        if (!property?.id) return;
        setIsLoading(true);
        try {
            const fetchedOffers = await SaleOffer.filter({ sale_property_id: property.id });
            setOffers(fetchedOffers.sort((a, b) => new Date(b.offer_date) - new Date(a.offer_date)));
        } catch (error) {
            console.error("Error loading offers:", error);
            toast({ title: "Error", description: "Could not load offers.", variant: "destructive" });
        }
        setIsLoading(false);
    }, [property, toast]);

    useEffect(() => {
        if (isOpen) {
            loadOffers();
        }
    }, [isOpen, loadOffers]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewOffer(prev => ({ ...prev, [name]: value }));
    };

    const handleDateChange = (date) => {
        setNewOffer(prev => ({ ...prev, offer_date: date }));
    };

    const handleAddOffer = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await SaleOffer.create({
                ...newOffer,
                sale_property_id: property.id,
                offer_amount: parseFloat(newOffer.offer_amount),
            });
            toast({ title: "Offer Added", description: "The new offer has been recorded." });
            setNewOffer({ buyer_name: '', offer_amount: '', offer_date: new Date(), notes: '' });
            loadOffers();
        } catch (error) {
            console.error("Error adding offer:", error);
            toast({ title: "Error", description: "Failed to add offer.", variant: "destructive" });
        }
        setIsSubmitting(false);
    };

    const handleDeleteOffer = async (offerId) => {
        if (!confirm("Are you sure you want to delete this offer?")) return;
        try {
            await SaleOffer.delete(offerId);
            toast({ title: "Offer Deleted", description: "The offer has been removed." });
            loadOffers();
        } catch (error) {
            console.error("Error deleting offer:", error);
            toast({ title: "Error", description: "Failed to delete offer.", variant: "destructive" });
        }
    };
    
    const handleAcceptOffer = (offer) => {
        // Call the parent handler to trigger the finalize sale modal
        if (onAcceptOffer) {
            onAcceptOffer(offer);
            onClose(); // Close this modal
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle className="text-2xl flex items-center gap-3">
                        <Handshake className="w-6 h-6 text-blue-600" />
                        Offers for: {property.name}
                    </DialogTitle>
                </DialogHeader>

                <div className="grid md:grid-cols-2 gap-8 max-h-[70vh] overflow-hidden">
                    {/* Offer List */}
                    <div className="space-y-4 overflow-y-auto pr-4">
                        <h3 className="text-lg font-semibold text-slate-700 border-b pb-2">Existing Offers ({offers.length})</h3>
                        {isLoading ? (
                            <div className="flex items-center justify-center h-48">
                                <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
                            </div>
                        ) : offers.length > 0 ? (
                            offers.map(offer => (
                                <div key={offer.id} className="p-4 rounded-lg border bg-slate-50 relative group">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-semibold text-slate-800">{offer.buyer_name}</p>
                                            <p className="text-lg font-bold text-green-600">
                                                {formatCurrency(offer.offer_amount, globalCurrency)}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                Offered on: {format(new Date(offer.offer_date), 'PPP')}
                                            </p>
                                        </div>
                                        <Badge variant={offer.status === 'accepted' ? 'default' : 'outline'} className="capitalize">{offer.status}</Badge>
                                    </div>
                                    {offer.notes && <p className="text-sm text-slate-600 mt-2 pt-2 border-t">{offer.notes}</p>}
                                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button
                                            size="sm"
                                            onClick={() => handleAcceptOffer(offer)}
                                            className="bg-green-500 hover:bg-green-600 text-white"
                                            disabled={offer.status === 'accepted'}
                                        >
                                            {offer.status === 'accepted' ? 'Accepted' : 'Accept'}
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="icon"
                                            onClick={() => handleDeleteOffer(offer.id)}
                                            className="h-8 w-8"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-center text-slate-500 py-10">No offers have been made for this property yet.</p>
                        )}
                    </div>

                    {/* Add Offer Form */}
                    <div className="space-y-4 border-l pl-8">
                         <h3 className="text-lg font-semibold text-slate-700 border-b pb-2">Add New Offer</h3>
                        <form onSubmit={handleAddOffer} className="space-y-4">
                            <div>
                                <Label htmlFor="buyer_name">Buyer Name</Label>
                                <Input id="buyer_name" name="buyer_name" value={newOffer.buyer_name} onChange={handleInputChange} required />
                            </div>
                            <div>
                                <Label htmlFor="offer_amount">Offer Amount ({globalCurrency})</Label>
                                <Input id="offer_amount" name="offer_amount" type="number" value={newOffer.offer_amount} onChange={handleInputChange} required />
                            </div>
                            <div>
                                <Label htmlFor="offer_date">Offer Date</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" className="w-full justify-start text-left font-normal">
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {newOffer.offer_date ? format(newOffer.offer_date, 'PPP') : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar mode="single" selected={newOffer.offer_date} onSelect={handleDateChange} initialFocus />
                                    </PopoverContent>
                                </Popover>
                            </div>
                            <div>
                                <Label htmlFor="notes">Notes</Label>
                                <Textarea id="notes" name="notes" value={newOffer.notes} onChange={handleInputChange} placeholder="Any conditions, comments, etc." />
                            </div>
                            <Button type="submit" disabled={isSubmitting} className="w-full">
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                        Adding...
                                    </>
                                ) : (
                                    <>
                                        <Plus className="w-4 h-4 mr-2" />
                                        Add Offer
                                    </>
                                )}
                            </Button>
                        </form>
                    </div>
                </div>

                <DialogFooter className="pt-6">
                    <DialogClose asChild>
                        <Button type="button" variant="outline">Close</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
