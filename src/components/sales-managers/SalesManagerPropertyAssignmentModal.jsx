import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Building, MapPin, Loader2 } from 'lucide-react';
import { useToast } from "@/components/ui/use-toast";

export default function SalesManagerPropertyAssignmentModal({ isOpen, onClose, onSave, manager, allSalesProperties = [], allSalesAssignments = [] }) {
    const [selectedPropertyIds, setSelectedPropertyIds] = useState(new Set());
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        if (manager && allSalesAssignments) {
            const currentAssignments = allSalesAssignments
                .filter(a => a.sales_manager_id === manager.id)
                .map(a => a.sale_property_id);
            setSelectedPropertyIds(new Set(currentAssignments));
        }
    }, [manager, allSalesAssignments, isOpen]);

    const handleToggleProperty = (propertyId) => {
        setSelectedPropertyIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(propertyId)) {
                newSet.delete(propertyId);
            } else {
                newSet.add(propertyId);
            }
            return newSet;
        });
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await onSave(Array.from(selectedPropertyIds));
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to save assignments.",
                variant: "destructive",
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Assign Sales Properties</DialogTitle>
                    <DialogDescription>
                        Assign properties for sale to <span className="font-semibold">{manager?.name}</span>.
                    </DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-96 pr-6">
                    <div className="space-y-4 py-4">
                        {allSalesProperties.length === 0 ? (
                            <p className="text-center text-slate-500">No properties available for sale.</p>
                        ) : (
                            allSalesProperties.map(property => (
                                <div key={property.id} className="flex items-center justify-between p-3 rounded-lg border bg-slate-50/50">
                                    <div className="flex items-center gap-4">
                                        <Checkbox
                                            id={`prop-${property.id}`}
                                            checked={selectedPropertyIds.has(property.id)}
                                            onCheckedChange={() => handleToggleProperty(property.id)}
                                        />
                                        <div>
                                            <label htmlFor={`prop-${property.id}`} className="font-semibold text-slate-800 flex items-center gap-2">
                                                <Building className="w-4 h-4 text-slate-500" />
                                                {property.name}
                                            </label>
                                            <p className="text-xs text-slate-500 flex items-center gap-2 mt-1">
                                                <MapPin className="w-3 h-3"/>
                                                {property.address}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </ScrollArea>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isSaving}>Cancel</Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null}
                        Save Assignments
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}