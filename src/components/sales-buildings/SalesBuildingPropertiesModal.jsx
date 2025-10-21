import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import PropertySaleCard from '../property-sales/PropertySaleCard';
import { useQueryClient } from "@tanstack/react-query";
import { useCurrency } from "@/components/contexts/CurrencyContext";
import { convertCurrency, formatCurrency } from "@/components/utils/currency";

export default function SalesBuildingPropertiesModal({ salesBuilding, properties, owners, managers, assignments, onClose, onEditProperty, onDeleteProperty, onMarkAsSold, onAcceptOffer, onCreateRentalListing }) {
    const queryClient = useQueryClient();
    const { globalCurrency } = useCurrency();
    
    if (!salesBuilding) return null;
    
    const buildingProperties = properties.filter(p => p.sales_building_id === salesBuilding.id);

    return (
        <Dialog open={!!salesBuilding} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>{salesBuilding.name} - Sales Properties</DialogTitle>
                    <DialogDescription>{buildingProperties.length} {buildingProperties.length === 1 ? 'property' : 'properties'} assigned to this building.</DialogDescription>
                </DialogHeader>
                <div className="flex-grow overflow-y-auto pr-2 -mr-4">
                    {buildingProperties.length > 0 ? (
                        <div className="grid md:grid-cols-2 gap-6">
                            {buildingProperties.map(p => (
                                <PropertySaleCard
                                    key={p.id}
                                    property={p}
                                    owner={owners.find(o => o.id === p.sale_property_owner_id)}
                                    managers={assignments.filter(a => a.sale_property_id === p.id).map(a => managers.find(m => m.id === a.sales_manager_id)).filter(Boolean)}
                                    onEdit={() => onEditProperty(p)}
                                    onDelete={() => onDeleteProperty(p.id, p.name)}
                                    onMarkAsSold={() => onMarkAsSold(p)}
                                    onAcceptOffer={onAcceptOffer}
                                    onRefresh={() => queryClient.invalidateQueries({ queryKey: ['salesData'] })}
                                    globalCurrency={globalCurrency}
                                    convertCurrency={convertCurrency}
                                    formatCurrency={formatCurrency}
                                    onCreateRentalListing={onCreateRentalListing}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 flex flex-col items-center justify-center h-full">
                            <p className="text-slate-500">No sales properties have been assigned to this building yet.</p>
                        </div>
                    )}
                </div>
                <div className="flex justify-end pt-4 border-t">
                    <Button onClick={onClose}>Close</Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}