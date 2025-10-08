import React, { useState, useEffect } from 'react';
import { Property } from '@/api/entities';
import { PropertyOwner } from '@/api/entities';
import { PropertyShare } from '@/api/entities';
import { Tenant } from '@/api/entities';
import { User } from '@/api/entities';
import { Message } from '@/api/entities';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Building2, Search, Plus, Eye, Edit } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import PropertyViewModal from "./PropertyViewModal";

export default function SharedToMe({ onAddToDashboardRequest }) {
  const [properties, setProperties] = useState([]);
  const [propertyOwners, setPropertyOwners] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [shares, setShares] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [viewingProperty, setViewingProperty] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSharedProperties();
  }, []);

  const loadSharedProperties = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      const [allProperties, allOwners, allTenants, allShares] = await Promise.all([
        Property.list('-created_date'),
        PropertyOwner.list('-created_date'),
        Tenant.list('-created_date'),
        PropertyShare.list('-created_date')
      ]);

      // Get shares for current user
      const userShares = (allShares || []).filter(s => 
        s && s.shared_with_email === user.email && s.status === 'accepted'
      );
      
      // Get shared properties
      const sharedPropertyIds = userShares.map(s => s.property_id);
      const sharedProperties = (allProperties || []).filter(p => 
        p && sharedPropertyIds.includes(p.id)
      );

      // Get related owners and tenants
      const sharedPropertyOwnerIds = sharedProperties.map(p => p.owner_id);
      const relatedOwners = (allOwners || []).filter(o => 
        o && sharedPropertyOwnerIds.includes(o.id)
      );
      
      const relatedTenants = (allTenants || []).filter(t => 
        t && sharedPropertyIds.includes(t.property_id)
      );

      setProperties(sharedProperties);
      setPropertyOwners(relatedOwners);
      setTenants(relatedTenants);
      setShares(userShares);
    } catch (error) {
      console.error("Error loading shared properties:", error);
      setProperties([]);
      setPropertyOwners([]);
      setTenants([]);
      setShares([]);
    }
    setIsLoading(false);
  };

  const getOwnerName = (ownerId) => {
    const owner = propertyOwners.find(o => o && o.id === ownerId);
    return owner?.name || 'N/A';
  };

  const getPropertyShare = (propertyId) => {
    return shares.find(s => s && s.property_id === propertyId);
  };

  const filteredProperties = properties.filter(property => {
    if (!property) return false;
    
    const matchesSearch = !searchQuery || 
      property.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      property.address?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      property.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      getOwnerName(property.owner_id)?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesSearch;
  });

  const SharedPropertyCard = ({ property }) => {
    const share = getPropertyShare(property.id);
    const ownerName = getOwnerName(property.owner_id);
    const tenant = tenants.find(t => t && t.property_id === property.id);
    const canEdit = share && ['edit', 'full'].includes(share.permission_level);
    const isInDashboard = share && share.include_in_dashboard;

    const statusColors = {
      occupied: "bg-green-100 text-green-800 border-green-200",
      vacant: "bg-amber-100 text-amber-800 border-amber-200",
      maintenance: "bg-red-100 text-red-800 border-red-200"
    };

    const permissionColors = {
      view: "bg-blue-100 text-blue-800",
      edit: "bg-purple-100 text-purple-800",
      full: "bg-green-100 text-green-800"
    };

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        layout
      >
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg h-full flex flex-col">
          <div className="p-4 space-y-3 flex-grow">
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-semibold text-slate-800 truncate">{property.name}</h3>
              <div className="flex flex-col items-end gap-1">
                <Badge className={`${statusColors[property.status]} border font-medium text-xs`}>
                  {property.status}
                </Badge>
                <Badge className={`${permissionColors[share?.permission_level]} text-xs`}>
                  {share?.permission_level} access
                </Badge>
                {isInDashboard && (
                  <Badge className="bg-slate-100 text-slate-700 text-xs">
                    In Dashboard
                  </Badge>
                )}
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <p className="text-slate-600 flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                {property.address}
              </p>
              <p className="text-slate-600">
                <span className="font-medium">Owner:</span> {ownerName}
              </p>
              <p className="text-slate-600">
                <span className="font-medium">Shared by:</span> {share?.shared_by_email}
              </p>
              {tenant && (
                <p className="text-slate-600">
                  <span className="font-medium">Current Tenant:</span> {tenant.name}
                </p>
              )}
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-b-xl flex justify-between items-center">
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setViewingProperty(property)}
              >
                <Eye className="w-4 h-4 mr-2" />
                View
              </Button>
              {canEdit && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => window.location.href = `/Properties?edit=${property.id}`}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              )}
            </div>
            
            {!isInDashboard && (
              <Button 
                size="sm" 
                onClick={() => onAddToDashboardRequest(property)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add to Dashboard
              </Button>
            )}
          </div>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Search */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <Input
              placeholder="Search shared properties..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-slate-600">
          {filteredProperties.length} shared {filteredProperties.length === 1 ? 'property' : 'properties'}
        </p>
      </div>

      {/* Properties Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {isLoading ? (
            Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-64 bg-slate-200 animate-pulse rounded-xl"></div>
            ))
          ) : filteredProperties.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <Building2 className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <h3 className="text-xl font-semibold text-slate-600 mb-2">
                {searchQuery ? 'No matching shared properties' : 'No shared properties'}
              </h3>
              <p className="text-slate-500">
                {searchQuery ? 'Try adjusting your search terms' : 'Properties shared with you will appear here'}
              </p>
            </div>
          ) : (
            filteredProperties.map((property) => (
              <SharedPropertyCard key={property.id} property={property} />
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Property View Modal */}
      <AnimatePresence>
        {viewingProperty && (
          <PropertyViewModal
            property={viewingProperty}
            ownerName={getOwnerName(viewingProperty.owner_id)}
            tenant={tenants.find(t => t && t.property_id === viewingProperty.id)}
            onClose={() => setViewingProperty(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}