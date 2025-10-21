
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Users, DollarSign, MapPin } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/components/utils/currency";

const statusColors = {
  occupied: "bg-green-100 text-green-800 border-green-200",
  vacant: "bg-amber-100 text-amber-800 border-amber-200", 
  maintenance: "bg-red-100 text-red-800 border-red-200"
};

export default function PropertyOverview({ properties, propertyOwners, isLoading, onPropertyClick }) {
  const getOwnerName = (ownerId) => {
    if (!propertyOwners || !Array.isArray(propertyOwners)) return 'Unknown Owner';
    const owner = propertyOwners.find(o => o && o.id === ownerId);
    return owner?.name || 'Unknown Owner';
  };

  if (isLoading) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Properties Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="p-4 border rounded-xl animate-pulse">
                <Skeleton className="h-5 w-48 mb-2" />
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-4 w-24" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }
  
  const propertiesToShow = properties || [];

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-800">
          <Building2 className="w-5 h-5 text-slate-600" />
          Properties Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`grid gap-4 ${propertiesToShow.length > 4 ? 'max-h-96 overflow-y-auto pr-2' : ''}`}>
          {propertiesToShow.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <Building2 className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p className="font-medium">No properties added yet</p>
              <p className="text-sm">Add your first rental property to get started</p>
            </div>
          ) : (
            propertiesToShow.map((property) => {
              const monthlyRent = property.annual_rent ? property.annual_rent / 12 : 0;
              return (
                <div 
                  key={property.id} 
                  onClick={() => onPropertyClick(property)}
                  className="p-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors duration-200 cursor-pointer"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-slate-800 text-lg">{property.name}</h3>
                      <p className="text-slate-600 text-sm">{property.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <MapPin className="w-4 h-4 text-slate-500" />
                        <p className="text-slate-600 text-sm">{property.address}</p>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Users className="w-4 h-4 text-blue-500" />
                        <p className="text-slate-600 text-sm">Owner: {getOwnerName(property.owner_id)}</p>
                      </div>
                    </div>
                    <Badge className={`${statusColors[property.status]} border font-medium`}>
                      {property.status}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-green-600" />
                      <span className="text-slate-600">Monthly Rent:</span>
                      <span className="font-bold text-slate-800">{formatCurrency(monthlyRent, property.currency)}</span>
                    </div>
                    {property.tenant_name && (
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-600" />
                        <span className="text-slate-600">Tenant:</span>
                        <span className="font-medium text-slate-800">{property.tenant_name}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
