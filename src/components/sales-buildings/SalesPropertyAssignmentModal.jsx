import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SaleProperty } from '@/api/entities';
import { Loader2 } from 'lucide-react';

export default function SalesPropertyAssignmentModal({ salesBuilding, onClose, onAssign }) {
  const [properties, setProperties] = useState([]);
  const [selectedProperties, setSelectedProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (salesBuilding) {
      setIsLoading(true);
      async function fetchProperties() {
        try {
          const allProperties = await SaleProperty.list();
          setProperties(allProperties);
          const currentBuildingProps = allProperties
            .filter(p => p.sales_building_id === salesBuilding.id)
            .map(p => p.id);
          setSelectedProperties(currentBuildingProps);
        } catch (error) {
          console.error("Failed to fetch sales properties:", error);
        } finally {
          setIsLoading(false);
        }
      }
      fetchProperties();
    }
  }, [salesBuilding]);

  const handleToggleProperty = (propertyId) => {
    setSelectedProperties(prev =>
      prev.includes(propertyId) ? prev.filter(id => id !== propertyId) : [...prev, propertyId]
    );
  };

  const handleAssign = () => {
    onAssign(salesBuilding.id, selectedProperties);
  };

  if (!salesBuilding) return null;

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Assign Sales Properties to {salesBuilding.name}</DialogTitle>
          <DialogDescription>
            Select the sales properties that belong to this building.
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-slate-500" />
          </div>
        ) : (
          <ScrollArea className="h-64 border rounded-md p-4">
            <div className="space-y-2">
              {properties.map(property => (
                <div key={property.id} className="flex items-center gap-2">
                  <Checkbox
                    id={`prop-${property.id}`}
                    checked={selectedProperties.includes(property.id)}
                    onCheckedChange={() => handleToggleProperty(property.id)}
                    disabled={property.sales_building_id && property.sales_building_id !== salesBuilding.id}
                  />
                  <label htmlFor={`prop-${property.id}`} className="text-sm">
                    {property.name}
                    {property.sales_building_id && property.sales_building_id !== salesBuilding.id && (
                      <span className="text-xs text-slate-400 ml-2">(Assigned to another building)</span>
                    )}
                  </label>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleAssign} disabled={isLoading}>Save Assignments</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}