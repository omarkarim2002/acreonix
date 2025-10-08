
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Property } from '@/api/entities';
import { PropertyOwner } from '@/api/entities';
import { Building as BuildingEntity } from '@/api/entities'; // Renamed to avoid conflict with icon
import { User } from '@/api/entities';
import { PropertyShare } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Plus, Share2, Building as BuildingIcon, CheckCircle, Clock } from 'lucide-react'; // Renamed icon
import { AnimatePresence, motion } from 'framer-motion';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import PropertyForm from '../components/properties/PropertyForm';
import PropertyCard from '../components/properties/PropertyCard';
import PropertyFilters from '../components/properties/PropertyFilters';
import PropertyViewModal from '../components/properties/PropertyViewModal';
import SharePropertyDialog from '../components/properties/SharePropertyDialog';
import SharedByMe from '../components/properties/SharedByMe';
import SharedToMe from '../components/properties/SharedToMe';
import { Skeleton } from "@/components/ui/skeleton";

export default function Properties() {
  const [properties, setProperties] = useState([]);
  const [propertyOwners, setPropertyOwners] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [shares, setShares] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [viewingProperty, setViewingProperty] = useState(null);
  const [sharingProperty, setSharingProperty] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    propertyType: 'all',
    ownerId: 'all',
    buildingId: 'all',
  });
  const { toast } = useToast();

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const [propertiesData, ownersData, buildingsData, sharesData] = await Promise.all([
        Property.list('-created_date'),
        PropertyOwner.list('-created_date'),
        BuildingEntity.list('-created_date'),
        PropertyShare.list(),
      ]);
      setProperties(propertiesData || []);
      setPropertyOwners(ownersData || []);
      setBuildings(buildingsData || []);
      setShares(sharesData || []);
    } catch (error) {
      console.error("Error loading data:", error);
      toast({ title: "Error", description: "Failed to load properties.", variant: "destructive" });
    }
    setIsLoading(false);
  }, [toast]);

  useEffect(() => {
    loadData();
    const urlParams = new URLSearchParams(window.location.search);
    const ownerIdFromUrl = urlParams.get('ownerId');
    if (ownerIdFromUrl) {
      setFilters(prevFilters => ({ ...prevFilters, ownerId: ownerIdFromUrl }));
    }
  }, [loadData]);

  const clearAllFilters = useCallback(() => {
    setFilters({
      search: '',
      status: 'all',
      propertyType: 'all',
      ownerId: 'all',
      buildingId: 'all',
    });
    // Also remove ownerId from URL query params if it exists
    const url = new URL(window.location.href);
    url.searchParams.delete('ownerId');
    window.history.pushState({}, '', url.toString());
  }, []);

  const handleSubmit = async (propertyData) => {
    try {
      const dataWithUser = { ...propertyData, created_by_user: currentUser?.email };
      if (editingProperty) {
        await Property.update(editingProperty.id, dataWithUser);
        toast({ title: 'Property Updated', description: 'The property has been successfully updated.' });
      } else {
        await Property.create(dataWithUser);
        toast({ title: 'Property Added', description: 'A new property has been added to your portfolio.' });
      }
      setShowForm(false);
      setEditingProperty(null);
      loadData();
    } catch (error) {
      console.error("Error saving property:", error);
      toast({ title: 'Error', description: 'Failed to save the property. Please try again.', variant: 'destructive' });
    }
  };

  const handleEdit = (property) => {
    setEditingProperty(property);
    setShowForm(true);
  };

  const handleDelete = async (propertyId) => {
    if (window.confirm("Are you sure you want to delete this property? This action cannot be undone.")) {
      try {
        await Property.delete(propertyId);
        toast({ title: 'Property Deleted', description: 'The property has been permanently removed.' });
        loadData();
      } catch (error) {
        console.error("Error deleting property:", error);
        toast({ title: 'Error', description: 'Failed to delete the property.', variant: 'destructive' });
      }
    }
  };

  const handleShare = (property) => {
    setSharingProperty(property);
  };

  const handleShareSubmit = async (shareData) => {
    try {
      await PropertyShare.create({
        ...shareData,
        shared_by_email: currentUser.email,
        shared_by_name: currentUser.full_name,
        property_name: sharingProperty.name,
      });
      toast({
        title: 'Invitation Sent',
        description: `An invitation to collaborate on ${sharingProperty.name} has been sent to ${shareData.shared_with_email}.`,
      });
      setSharingProperty(null);
      loadData(); // To refresh share counts
    } catch (error) {
      console.error('Error sharing property:', error);
      toast({
        title: 'Error',
        description: 'Failed to share the property. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleAcceptShare = async (share) => {
    try {
      await PropertyShare.update(share.id, { ...share, status: 'accepted' });
      toast({ title: 'Share Accepted', description: `You can now access ${share.property_name}.` });
      loadData();
    } catch (error) {
      console.error("Error accepting share:", error);
      toast({ title: 'Error', description: 'Failed to accept the share.', variant: 'destructive' });
    }
  };

  const handleDeclineShare = async (share) => {
    try {
      await PropertyShare.update(share.id, { ...share, status: 'declined' });
      toast({ title: 'Share Declined' });
      loadData();
    } catch (error) {
      console.error("Error declining share:", error);
      toast({ title: 'Error', description: 'Failed to decline the share.', variant: 'destructive' });
    }
  };

  const filteredProperties = useMemo(() => {
    return properties.filter(p => {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch =
        p.name.toLowerCase().includes(searchLower) ||
        p.address.toLowerCase().includes(searchLower);

      const matchesStatus = filters.status === 'all' || p.status === filters.status;
      const matchesType = filters.propertyType === 'all' || p.property_type === filters.propertyType;
      const matchesOwner = filters.ownerId === 'all' || p.owner_id === filters.ownerId;
      const matchesBuilding = filters.buildingId === 'all' || p.building_id === filters.buildingId;
      
      const isOwned = p.created_by_user === currentUser?.email;
      const isSharedToMe = shares.some(s => s.property_id === p.id && s.shared_with_email === currentUser?.email && s.status === 'accepted');

      return (isOwned || isSharedToMe) && matchesSearch && matchesStatus && matchesType && matchesOwner && matchesBuilding;
    });
  }, [properties, filters, shares, currentUser]);

  const sharesSentByMe = useMemo(() => {
    if (!currentUser) return [];
    return shares.filter(s => s.shared_by_email === currentUser.email);
  }, [shares, currentUser]);

  const sharesReceivedByMe = useMemo(() => {
    if (!currentUser) return [];
    return shares.filter(s => s.shared_with_email === currentUser.email);
  }, [shares, currentUser]);

  const isInFormMode = showForm;

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        <AnimatePresence>
          {!isInFormMode && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
                    My Properties
                  </h1>
                  <p className="text-slate-600 font-medium">
                    View, add, and manage your property portfolio
                  </p>
                </div>
                <Button onClick={() => { setEditingProperty(null); setShowForm(true); }}>
                  <Plus className="w-5 h-5 mr-2" />
                  Add Property
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {showForm ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <PropertyForm
                property={editingProperty}
                propertyOwners={propertyOwners}
                buildings={buildings}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setShowForm(false);
                  setEditingProperty(null);
                }}
              />
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
            >
              <Tabs defaultValue="my-properties" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="my-properties">
                    <BuildingIcon className="w-4 h-4 mr-2" />
                    My Properties ({filteredProperties.length})
                  </TabsTrigger>
                  <TabsTrigger value="shared-by-me">
                    <Share2 className="w-4 h-4 mr-2" />
                    Shared By Me ({sharesSentByMe.length})
                  </TabsTrigger>
                  <TabsTrigger value="shared-to-me">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Shared With Me ({sharesReceivedByMe.filter(s => s.status === 'accepted').length})
                    {sharesReceivedByMe.filter(s => s.status === 'pending').length > 0 && (
                      <Badge className="ml-2 bg-amber-500 text-white">
                        {sharesReceivedByMe.filter(s => s.status === 'pending').length}
                      </Badge>
                    )}
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="my-properties" className="space-y-6">
                  <PropertyFilters
                    filters={filters}
                    setFilters={setFilters}
                    propertyOwners={propertyOwners}
                    buildings={buildings}
                    onClearAll={clearAllFilters}
                  />
                  {isLoading ? (
                     <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-96 w-full" />)}
                     </div>
                  ) : filteredProperties.length > 0 ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredProperties.map(property => (
                        <PropertyCard
                          key={property.id}
                          property={property}
                          propertyOwners={propertyOwners}
                          buildings={buildings}
                          onEdit={handleEdit}
                          onDelete={handleDelete}
                          onView={setViewingProperty}
                          onShare={handleShare}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <BuildingIcon className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                      <h3 className="text-xl font-semibold text-slate-600">No properties found</h3>
                      <p className="text-slate-500 mt-2">
                        Try adjusting your filters or add a new property to get started.
                      </p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="shared-by-me">
                  <SharedByMe shares={sharesSentByMe} />
                </TabsContent>

                <TabsContent value="shared-to-me">
                  <SharedToMe 
                    shares={sharesReceivedByMe}
                    onAccept={handleAcceptShare}
                    onDecline={handleDeclineShare}
                  />
                </TabsContent>
              </Tabs>
            </motion.div>
          )}
        </AnimatePresence>

        {viewingProperty && (
          <PropertyViewModal
            property={viewingProperty}
            propertyOwner={propertyOwners.find(o => o.id === viewingProperty.owner_id)}
            building={buildings.find(b => b.id === viewingProperty.building_id)}
            onClose={() => setViewingProperty(null)}
            onEdit={handleEdit}
          />
        )}

        {sharingProperty && (
          <SharePropertyDialog
            property={sharingProperty}
            onShare={handleShareSubmit}
            onCancel={() => setSharingProperty(null)}
          />
        )}
      </div>
    </div>
  );
}
