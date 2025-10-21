import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Home, Eye } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { formatCurrency } from '@/components/utils/currency';

export default function BuildingPropertiesModal({ isOpen, onClose, building, properties = [] }) {
  const navigate = useNavigate();

  if (!isOpen || !building) return null;

  const handleViewProperty = (propertyId) => {
    onClose();
    navigate(`${createPageUrl('PropertyDetail')}?id=${propertyId}`);
  };

  const buildingProperties = properties.filter(p => p.building_id === building.id);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Properties in {building.name}</DialogTitle>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto p-4">
          {buildingProperties.length > 0 ? (
            <div className="space-y-4">
              {buildingProperties.map(property => (
                <Card key={property.id}>
                  <CardContent className="p-4 flex justify-between items-center">
                    <div>
                      <h4 className="font-semibold">{property.name}</h4>
                      <p className="text-sm text-slate-500">{property.address}</p>
                      <div className="text-sm font-bold mt-1">{formatCurrency(property.annual_rent / 12, property.currency)} / month</div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewProperty(property.id)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <Home className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No properties</h3>
              <p className="mt-1 text-sm text-gray-500">No properties have been assigned to this building yet.</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}