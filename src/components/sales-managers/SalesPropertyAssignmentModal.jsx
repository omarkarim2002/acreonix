import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { SalesAssignment } from '@/api/entities';
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Search } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from '@/components/utils/currency';

export default function SalesPropertyAssignmentModal({ manager, allProperties, existingAssignments, onClose, onAssignmentsUpdated }) {
    const [selectedPropertyIds, setSelectedPropertyIds] = useState([]);
    const [isSaving, setIsSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const { toast } = useToast();

    useEffect(() => {
        if (manager && existingAssignments) {
            const currentIds = existingAssignments.map(a => a.sale_property_id);
            setSelectedPropertyIds(currentIds);
        }
    }, [manager, existingAssignments]);

    const handlePropertyToggle = (propertyId, checked) => {
        setSelectedPropertyIds(prev => 
            checked 
                ? [...prev, propertyId]
                : prev.filter(id => id !== propertyId)
        );
    };

    const filteredProperties = allProperties.filter(property =>
        property.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.address.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const originalIds = existingAssignments.map(a => a.sale_property_id);

            // Properties to add assignments for
            const idsToAdd = selectedPropertyIds.filter(id => !originalIds.includes(id));
            
            // Assignments to remove
            const assignmentsToRemove = existingAssignments.filter(a => !selectedPropertyIds.includes(a.sale_property_id));

            // Create new assignments
            const creationPromises = idsToAdd.map(propId =>
                SalesAssignment.create({
                    sales_manager_id: manager.id,
                    sale_property_id: propId,
                    assignment_date: new Date().toISOString().split('T')[0],
                    assignment_type: 'primary',
                    status: 'active'
                })
            );

            // Delete removed assignments
            const deletionPromises = assignmentsToRemove.map(assignment =>
                SalesAssignment.delete(assignment.id)
            );

            // Execute all operations
            await Promise.all([...creationPromises, ...deletionPromises]);

            toast({ 
                title: "Success", 
                description: `Assignments updated for ${manager.name}. Added ${idsToAdd.length} properties, removed ${assignmentsToRemove.length} properties.`
            });
            
            onAssignmentsUpdated();
            onClose();

        } catch (error) {
            console.error("Failed to update assignments:", error);
            toast({ 
                title: "Error", 
                description: "Failed to update assignments. Please try again.", 
                variant: "destructive" 
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={!!manager} onOpenChange={(isOpen) => !isOpen && onClose()}>
            <DialogContent className="sm:max-w-[600px] max-h-[80vh]">
                <DialogHeader>
                    <DialogTitle>Assign Properties to {manager?.name}</DialogTitle>
                </DialogHeader>
                
                <div className="space-y-4">
                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <Input
                            placeholder="Search properties..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>

                    {/* Property List */}
                    <div className="max-h-96 overflow-y-auto space-y-3">
                        {filteredProperties.length > 0 ? (
                            filteredProperties.map(property => (
                                <div 
                                    key={property.id} 
                                    className="flex items-start gap-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                                >
                                    <Checkbox
                                        checked={selectedPropertyIds.includes(property.id)}
                                        onCheckedChange={(checked) => handlePropertyToggle(property.id, checked)}
                                        className="mt-1"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1">
                                                <h4 className="font-semibold text-slate-800 truncate">{property.name}</h4>
                                                <p className="text-sm text-slate-600 truncate">{property.address}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <Badge 
                                                        className={
                                                            property.status === 'active' ? 'bg-green-100 text-green-800' :
                                                            property.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                            property.status === 'sold' ? 'bg-blue-100 text-blue-800' :
                                                            'bg-red-100 text-red-800'
                                                        }
                                                    >
                                                        {property.status}
                                                    </Badge>
                                                    {property.property_type && (
                                                        <Badge variant="outline" className="capitalize text-xs">
                                                            {property.property_type.replace('_', ' ')}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold text-green-600">
                                                    {formatCurrency(property.listing_price || 0, property.currency || 'USD')}
                                                </p>
                                                {property.bedrooms && property.bathrooms && (
                                                    <p className="text-xs text-slate-500">
                                                        {property.bedrooms}bd • {property.bathrooms}ba
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8 text-slate-500">
                                {searchTerm ? 'No properties match your search.' : 'No properties available.'}
                            </div>
                        )}
                    </div>

                    {/* Summary */}
                    <div className="bg-slate-50 p-3 rounded-lg">
                        <p className="text-sm font-medium text-slate-700">
                            Selected: {selectedPropertyIds.length} properties
                        </p>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isSaving}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            'Save Assignments'
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}