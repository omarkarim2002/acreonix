
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { MultiSelect } from "@/components/ui/MultiSelect";
import { SalesAssignment } from '@/api/entities';
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from '@/components/utils/currency';

export default function GlobalSalesAssignmentModal({ isOpen, onClose, onAssignmentsUpdated, allProperties = [], allManagers = [], allAssignments = [] }) {
    const [assignments, setAssignments] = useState({});
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        if (isOpen && allProperties && allAssignments) {
            const initialAssignments = {};
            allProperties.forEach(property => {
                const managerIds = allAssignments
                    .filter(a => a.sale_property_id === property.id)
                    .map(a => a.sales_manager_id);
                initialAssignments[property.id] = managerIds;
            });
            setAssignments(initialAssignments);
        }
    }, [isOpen, allProperties, allAssignments]);

    const handleAssignmentChange = (propertyId, managerIds) => {
        setAssignments(prev => ({
            ...prev,
            [propertyId]: managerIds,
        }));
    };
    
    const handleSave = async () => {
        setIsSaving(true);
        try {
            const promises = [];

            for (const propertyId in assignments) {
                const newManagerIds = assignments[propertyId] || [];
                const existingAssignmentsForProp = allAssignments.filter(a => a.sale_property_id === propertyId);
                const existingManagerIds = existingAssignmentsForProp.map(a => a.sales_manager_id);

                const idsToAdd = newManagerIds.filter(id => !existingManagerIds.includes(id));
                const assignmentsToRemove = existingAssignmentsForProp.filter(a => !newManagerIds.includes(a.sales_manager_id));

                idsToAdd.forEach(managerId => {
                    promises.push(SalesAssignment.create({
                        sale_property_id: propertyId,
                        sales_manager_id: managerId,
                    }));
                });

                assignmentsToRemove.forEach(assignment => {
                    promises.push(SalesAssignment.delete(assignment.id));
                });
            }

            await Promise.all(promises);

            toast({ title: "Success", description: "Property assignments have been updated." });
            onAssignmentsUpdated();
            onClose();

        } catch (error) {
            console.error("Failed to update assignments:", error);
            toast({ title: "Error", description: "Failed to update assignments.", variant: "destructive" });
        } finally {
            setIsSaving(false);
        }
    };

    const managerOptions = allManagers.map(manager => ({
        value: manager.id,
        label: manager.name
    }));

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Manage Property Sales Assignments</DialogTitle>
                </DialogHeader>
                <div className="py-4 space-y-4">
                    {allProperties.map(property => (
                        <Card key={property.id}>
                             <CardHeader className="pb-3">
                                <CardTitle className="flex items-center justify-between">
                                    <div>
                                        <span className="text-lg">{property.name}</span>
                                        <p className="text-sm font-normal text-slate-600 mt-1">{property.address}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-medium text-green-600">
                                            {formatCurrency(property.listing_price || 0, property.currency || 'USD')}
                                        </p>
                                    </div>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <label className="text-sm font-medium text-slate-700 block mb-2">Assigned Managers</label>
                                <MultiSelect
                                    options={managerOptions}
                                    selected={assignments[property.id] || []}
                                    onChange={(selectedIds) => handleAssignmentChange(property.id, selectedIds)}
                                    placeholder="Select sales managers..."
                                />
                            </CardContent>
                        </Card>
                    ))}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isSaving}>Cancel</Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                        Save All Assignments
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
