
import React, { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { User } from '@/api/entities';

// Rental Imports
import { Building } from '@/api/entities';
import { Property } from '@/api/entities';
import BuildingForm from '../components/buildings/BuildingForm';
import BuildingCard from '../components/buildings/BuildingCard';
import PropertyAssignmentModal from '../components/buildings/PropertyAssignmentModal';
import BuildingPropertiesModal from '../components/buildings/BuildingPropertiesModal';

// Sales Imports
import { SalesBuilding } from '@/api/entities';
import { SaleProperty } from '@/api/entities';
import { SalesManager } from '@/api/entities';
import { SalesAssignment } from '@/api/entities';
import { SalePropertyOwner } from '@/api/entities';
import SalesBuildingForm from '../components/sales-buildings/SalesBuildingForm';
import SalesBuildingCard from '../components/sales-buildings/SalesBuildingCard';
import SalesPropertyAssignmentModal from '../components/sales-buildings/SalesPropertyAssignmentModal';
import SalesBuildingPropertiesModal from '../components/sales-buildings/SalesBuildingPropertiesModal';

// UI Imports
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { AnimatePresence, motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function BuildingsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState('rentals');

  // --- RENTAL STATE ---
  const [showForm, setShowForm] = useState(false);
  const [editingBuilding, setEditingBuilding] = useState(null);
  const [viewingProperties, setViewingProperties] = useState(null);
  const [assigningProperties, setAssigningProperties] = useState(null);

  // --- SALES STATE ---
  const [showSalesForm, setShowSalesForm] = useState(false);
  const [editingSalesBuilding, setEditingSalesBuilding] = useState(null);
  const [viewingSalesProperties, setViewingSalesProperties] = useState(null);
  const [assigningSalesProperties, setAssigningSalesProperties] = useState(null);
  
  // --- DATA FETCHING ---
  const { data: currentUser } = useQuery({ queryKey: ['currentUser'], queryFn: () => User.me() });
  
  const { data: rentalData, isLoading: isRentalLoading } = useQuery({
    queryKey: ['rentalBuildingsData'],
    queryFn: async () => {
      const [buildings, properties] = await Promise.all([Building.list(), Property.list()]);
      return { buildings: buildings || [], properties: properties || [] };
    },
    initialData: { buildings: [], properties: [] }
  });

  const { data: salesData, isLoading: isSalesLoading } = useQuery({
    queryKey: ['salesBuildingsData'],
    queryFn: async () => {
      const [buildings, properties, owners, managers, assignments] = await Promise.all([
        SalesBuilding.list(),
        SaleProperty.list(),
        SalePropertyOwner.list(),
        SalesManager.list(),
        SalesAssignment.list()
      ]);
      return { 
        buildings: buildings || [], 
        properties: properties || [],
        owners: owners || [],
        managers: managers || [],
        assignments: assignments || [],
      };
    },
    initialData: { buildings: [], properties: [], owners: [], managers: [], assignments: [] }
  });
  
  // --- MUTATIONS ---
  const invalidateRentalData = () => queryClient.invalidateQueries({ queryKey: ['rentalBuildingsData'] });
  const invalidateSalesData = () => queryClient.invalidateQueries({ queryKey: ['salesBuildingsData'] });

  const createBuildingMutation = useMutation({ mutationFn: (data) => Building.create(data), onSuccess: invalidateRentalData });
  const updateBuildingMutation = useMutation({ mutationFn: ({ id, data }) => Building.update(id, data), onSuccess: invalidateRentalData });
  const deleteBuildingMutation = useMutation({ mutationFn: (id) => Building.delete(id), onSuccess: invalidateRentalData });
  const updatePropertyMutation = useMutation({ mutationFn: ({ id, data }) => Property.update(id, data), onSuccess: invalidateRentalData });

  const createSalesBuildingMutation = useMutation({ mutationFn: (data) => SalesBuilding.create(data), onSuccess: invalidateSalesData });
  const updateSalesBuildingMutation = useMutation({ mutationFn: ({ id, data }) => SalesBuilding.update(id, data), onSuccess: invalidateSalesData });
  const deleteSalesBuildingMutation = useMutation({ mutationFn: (id) => SalesBuilding.delete(id), onSuccess: invalidateSalesData });
  const updateSalePropertyMutation = useMutation({ mutationFn: ({ id, data }) => SaleProperty.update(id, data), onSuccess: invalidateSalesData });

  // --- RENTAL HANDLERS ---
  const handleRentalSubmit = async (buildingData) => {
    try {
      const dataWithUser = { ...buildingData, created_by_user: currentUser.email };
      if (editingBuilding) {
        await updateBuildingMutation.mutateAsync({ id: editingBuilding.id, data: dataWithUser });
        toast({ title: "Building updated" });
      } else {
        await createBuildingMutation.mutateAsync(dataWithUser);
        toast({ title: "Building created" });
      }
      setShowForm(false);
      setEditingBuilding(null);
    } catch (error) {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  const handleRentalDelete = async (id) => {
    if (window.confirm("Are you sure? This will also unassign all properties from this building.")) {
      try {
        const propertiesToUpdate = rentalData.properties.filter(p => p.building_id === id);
        await Promise.all(propertiesToUpdate.map(p => updatePropertyMutation.mutateAsync({ id: p.id, data: { building_id: null } })));
        await deleteBuildingMutation.mutateAsync(id);
        toast({ title: "Building deleted" });
      } catch (error) {
        toast({ title: "Error", variant: "destructive" });
      }
    }
  };

  const handleAssignRentalProperties = async ({ building_id, property_ids, action }) => {
    try {
      if (action === 'assign') {
        await Promise.all(
          property_ids.map(id => updatePropertyMutation.mutateAsync({ id: id, data: { building_id: building_id } }))
        );
      } else if (action === 'remove') {
        await Promise.all(
          property_ids.map(id => updatePropertyMutation.mutateAsync({ id: id, data: { building_id: null } }))
        );
      }
      toast({ title: "Assignments updated" });
      setAssigningProperties(null);
    } catch (error) {
      toast({ title: "Error assigning properties", variant: "destructive" });
    }
  };

  // --- SALES HANDLERS ---
  const handleSalesSubmit = async (buildingData) => {
    try {
      const dataWithUser = { ...buildingData, created_by_user: currentUser.email };
      if (editingSalesBuilding) {
        await updateSalesBuildingMutation.mutateAsync({ id: editingSalesBuilding.id, data: dataWithUser });
        toast({ title: "Sales Building updated" });
      } else {
        await createSalesBuildingMutation.mutateAsync(dataWithUser);
        toast({ title: "Sales Building created" });
      }
      setShowSalesForm(false);
      setEditingSalesBuilding(null);
    } catch (error) {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  const handleSalesDelete = async (id) => {
    if (window.confirm("Are you sure? This will also unassign all sales properties from this building.")) {
      try {
        const propertiesToUpdate = salesData.properties.filter(p => p.sales_building_id === id);
        await Promise.all(propertiesToUpdate.map(p => updateSalePropertyMutation.mutateAsync({ id: p.id, data: { sales_building_id: null } })));
        await deleteSalesBuildingMutation.mutateAsync(id);
        toast({ title: "Sales Building deleted" });
      } catch (error) {
        toast({ title: "Error", variant: "destructive" });
      }
    }
  };
  
  const handleAssignSalesProperties = async (buildingId, propertyIds) => {
    try {
      const propertiesForBuilding = salesData.properties.filter(p => p.sales_building_id === buildingId);
      const toUnassign = propertiesForBuilding.filter(p => !propertyIds.includes(p.id));
      const toAssign = propertyIds.filter(id => !propertiesForBuilding.some(p => p.id === id));
      
      await Promise.all([
        ...toUnassign.map(p => updateSalePropertyMutation.mutateAsync({ id: p.id, data: { sales_building_id: null } })),
        ...toAssign.map(id => updateSalePropertyMutation.mutateAsync({ id: id, data: { sales_building_id: buildingId } })),
      ]);
      toast({ title: "Assignments updated" });
      setAssigningSalesProperties(null);
    } catch (error) {
      toast({ title: "Error assigning properties", variant: "destructive" });
    }
  };


  const isLoading = isRentalLoading || isSalesLoading;

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <AnimatePresence>
        {(showForm || showSalesForm) && (
          <motion.div
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/30 z-20"
          >
            {showForm && (
              <BuildingForm
                building={editingBuilding}
                onSubmit={handleRentalSubmit}
                onCancel={() => { setShowForm(false); setEditingBuilding(null); }}
              />
            )}
            {showSalesForm && (
              <SalesBuildingForm
                building={editingSalesBuilding}
                onSubmit={handleSalesSubmit}
                onCancel={() => { setShowSalesForm(false); setEditingSalesBuilding(null); }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Buildings</h1>
            <p className="text-slate-500">Manage your rental and sales building portfolios.</p>
          </div>
          <Button onClick={() => {
            if (activeTab === 'rentals') {
              setEditingBuilding(null); setShowForm(true);
            } else {
              setEditingSalesBuilding(null); setShowSalesForm(true);
            }
          }}>
            <Plus className="w-5 h-5 mr-2" /> Add Building
          </Button>
        </div>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-sm">
                <TabsTrigger value="rentals">Rental Buildings</TabsTrigger>
                <TabsTrigger value="sales">Sales Buildings</TabsTrigger>
            </TabsList>
            
            {/* RENTAL BUILDINGS TAB */}
            <TabsContent value="rentals" className="mt-6">
                {isLoading ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-72 w-full" />)}
                    </div>
                ) : (
                    rentalData.buildings.length > 0 ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {rentalData.buildings.map(b => (
                                <BuildingCard
                                    key={b.id}
                                    building={b}
                                    properties={rentalData.properties.filter(p => p.building_id === b.id)}
                                    onEdit={() => { setEditingBuilding(b); setShowForm(true); }}
                                    onDelete={() => handleRentalDelete(b.id)}
                                    onView={() => setViewingProperties(b)}
                                    onAssignProperties={() => setAssigningProperties(b)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12"><p className="text-slate-500">No rental buildings found. Add one to get started.</p></div>
                    )
                )}
            </TabsContent>

            {/* SALES BUILDINGS TAB */}
            <TabsContent value="sales" className="mt-6">
                {isLoading ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-72 w-full" />)}
                    </div>
                ) : (
                    salesData.buildings.length > 0 ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {salesData.buildings.map(b => (
                                <SalesBuildingCard
                                    key={b.id}
                                    salesBuilding={b}
                                    propertyCount={salesData.properties.filter(p => p.sales_building_id === b.id).length}
                                    onEdit={() => { setEditingSalesBuilding(b); setShowSalesForm(true); }}
                                    onDelete={() => handleSalesDelete(b.id)}
                                    onViewProperties={() => setViewingSalesProperties(b)}
                                    onAssignProperties={() => setAssigningSalesProperties(b)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12"><p className="text-slate-500">No sales buildings found. Add one to get started.</p></div>
                    )
                )}
            </TabsContent>
        </Tabs>
      </div>

      {/* RENTAL MODALS */}
      <BuildingPropertiesModal
        isOpen={!!viewingProperties}
        building={viewingProperties}
        properties={viewingProperties ? rentalData.properties.filter(p => p.building_id === viewingProperties.id) : []}
        onClose={() => setViewingProperties(null)}
      />
      <PropertyAssignmentModal
        building={assigningProperties}
        properties={rentalData.properties}
        onClose={() => setAssigningProperties(null)}
        onSubmit={handleAssignRentalProperties}
      />

      {/* SALES MODALS */}
      {viewingSalesProperties && (
        <SalesBuildingPropertiesModal
            salesBuilding={viewingSalesProperties}
            properties={salesData.properties}
            owners={salesData.owners}
            managers={salesData.managers}
            assignments={salesData.assignments}
            onClose={() => setViewingSalesProperties(null)}
            // Dummy functions for property card actions inside modal
            onEditProperty={() => {}}
            onDeleteProperty={() => {}}
            onMarkAsSold={() => {}}
            onAcceptOffer={() => {}}
            onCreateRentalListing={() => {}}
        />
      )}
      <SalesPropertyAssignmentModal
        salesBuilding={assigningSalesProperties}
        onClose={() => setAssigningSalesProperties(null)}
        onAssign={handleAssignSalesProperties}
      />
    </div>
  );
}
