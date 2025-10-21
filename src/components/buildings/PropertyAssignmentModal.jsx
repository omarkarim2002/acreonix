
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Building2, Check, X } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function PropertyAssignmentModal({ building, properties = [], onSubmit, onClose }) {
    const [selectedProperties, setSelectedProperties] = useState([]);
    const [activeTab, setActiveTab] = useState('assign');

    useEffect(() => {
        // Reset selections when building changes or properties list changes
        // This is important to clear selections if the modal is opened for a different building
        // or if the underlying properties data changes significantly.
        setSelectedProperties([]);
        setActiveTab('assign'); // Optionally reset tab to 'assign'
    }, [building, properties]); // Added properties to dependency array for robustness

    // Prevent rendering if building is null or undefined, which could cause crashes
    if (!building) {
        return null;
    }

    // Properties currently assigned to this building
    const assignedProperties = properties.filter(p => p.building_id === building.id);
    
    // Properties not assigned to any building
    const unassignedProperties = properties.filter(p => !p.building_id);
    
    // Properties assigned to other buildings
    const otherAssignedProperties = properties.filter(p => p.building_id && p.building_id !== building.id);

    const handlePropertyToggle = (propertyId) => {
        setSelectedProperties(prev => 
            prev.includes(propertyId)
                ? prev.filter(id => id !== propertyId)
                : [...prev, propertyId]
        );
    };

    const handleSubmit = (action) => {
        if (selectedProperties.length === 0) return;
        
        onSubmit({
            building_id: building.id,
            property_ids: selectedProperties,
            action: action
        });
        setSelectedProperties([]); // Clear selection after submission
    };

    const PropertyList = ({ properties: propList, showBuildingInfo = false }) => (
        <div className="space-y-3 max-h-80 overflow-y-auto">
            {propList.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                    <Building2 className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                    <p>No properties available</p>
                </div>
            ) : (
                propList.map((property) => (
                    <div key={property.id} className="flex items-center space-x-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50">
                        <Checkbox
                            id={`property-${property.id}`}
                            checked={selectedProperties.includes(property.id)}
                            onCheckedChange={() => handlePropertyToggle(property.id)}
                        />
                        <div className="flex-1">
                            <Label
                                htmlFor={`property-${property.id}`}
                                className="cursor-pointer font-medium text-slate-800"
                            >
                                {property.name}
                            </Label>
                            <p className="text-sm text-slate-600">{property.address}</p>
                            {showBuildingInfo && property.building_id && (
                                <Badge variant="outline" className="mt-1 text-xs">
                                    Assigned to another building
                                </Badge>
                            )}
                        </div>
                        <div className="text-right">
                            <Badge className={`${
                                property.status === 'occupied' ? 'bg-green-100 text-green-800' :
                                property.status === 'vacant' ? 'bg-amber-100 text-amber-800' :
                                'bg-red-100 text-red-800'
                            }`}>
                                {property.status}
                            </Badge>
                        </div>
                    </div>
                ))
            )}
        </div>
    );

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl">
                        <Building2 className="w-6 h-6 text-blue-600" />
                        Manage Properties for {building.name}
                    </DialogTitle>
                </DialogHeader>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="assign">
                            Assign Properties ({unassignedProperties.length + otherAssignedProperties.length})
                        </TabsTrigger>
                        <TabsTrigger value="remove">
                            Remove Properties ({assignedProperties.length})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="assign" className="space-y-4">
                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <h3 className="font-semibold text-blue-800 mb-2">Assign Properties to {building.name}</h3>
                            <p className="text-sm text-blue-700">
                                Select properties to assign to this building. Properties assigned to other buildings will be moved to this one.
                            </p>
                        </div>
                        
                        {unassignedProperties.length > 0 && (
                            <div>
                                <h4 className="font-medium text-slate-700 mb-2">Unassigned Properties</h4>
                                <PropertyList properties={unassignedProperties} />
                            </div>
                        )}

                        {otherAssignedProperties.length > 0 && (
                            <div>
                                <h4 className="font-medium text-slate-700 mb-2">Properties Assigned to Other Buildings</h4>
                                <PropertyList properties={otherAssignedProperties} showBuildingInfo={true} />
                            </div>
                        )}

                        <div className="flex justify-end gap-3 pt-4">
                            <Button variant="outline" onClick={onClose}>
                                Cancel
                            </Button>
                            <Button 
                                onClick={() => handleSubmit('assign')}
                                disabled={selectedProperties.length === 0}
                                className="bg-green-600 hover:bg-green-700"
                            >
                                <Check className="w-4 h-4 mr-2" />
                                Assign {selectedProperties.length} {selectedProperties.length === 1 ? 'Property' : 'Properties'}
                            </Button>
                        </div>
                    </TabsContent>

                    <TabsContent value="remove" className="space-y-4">
                        <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                            <h3 className="font-semibold text-amber-800 mb-2">Remove Properties from {building.name}</h3>
                            <p className="text-sm text-amber-700">
                                Select properties to remove from this building. They will become unassigned.
                            </p>
                        </div>

                        <PropertyList properties={assignedProperties} />

                        <div className="flex justify-end gap-3 pt-4">
                            <Button variant="outline" onClick={onClose}>
                                Cancel
                            </Button>
                            <Button 
                                onClick={() => handleSubmit('remove')}
                                disabled={selectedProperties.length === 0}
                                variant="destructive"
                            >
                                <X className="w-4 h-4 mr-2" />
                                Remove {selectedProperties.length} {selectedProperties.length === 1 ? 'Property' : 'Properties'}
                            </Button>
                        </div>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}
