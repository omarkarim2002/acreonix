import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { PropertyOwner } from '@/api/entities';
import { SalePropertyOwner } from '@/api/entities';
import { Property } from '@/api/entities';
import { SaleProperty } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Plus, Users } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { AnimatePresence, motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from '@/components/ui/skeleton';
import PropertyOwnerCard from '../components/property-owners/PropertyOwnerCard';
import PropertyOwnerForm from '../components/property-owners/PropertyOwnerForm';
import SalePropertyOwnerCard from '../components/sale-property-owners/SalePropertyOwnerCard';
import SalePropertyOwnerForm from '../components/sale-property-owners/SalePropertyOwnerForm';
import PropertyOwnerViewModal from '../components/property-owners/PropertyOwnerViewModal';
import PropertyAssignmentModal from '../components/sale-property-owners/PropertyAssignmentModal';
import RentalPropertyAssignmentModal from '../components/property-owners/PropertyAssignmentModal';

export default function Owners() {
  const [activeTab, setActiveTab] = useState('rental');
  const [rentalOwners, setRentalOwners] = useState([]);
  const [salesOwners, setSalesOwners] = useState([]);
  const [properties, setProperties] = useState([]);
  const [saleProperties, setSaleProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingOwner, setEditingOwner] = useState(null);
  const [viewingOwner, setViewingOwner] = useState(null);
  const [assigningOwner, setAssigningOwner] = useState(null);
  const [assigningRentalOwner, setAssigningRentalOwner] = useState(null);
  const { toast } = useToast();

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [rentalOwnersData, salesOwnersData, propertiesData, salePropertiesData] = await Promise.all([
        PropertyOwner.list('-created_date'),
        SalePropertyOwner.list('-created_date'),
        Property.list(),
        SaleProperty.list(),
      ]);
      setRentalOwners(rentalOwnersData || []);
      setSalesOwners(salesOwnersData || []);
      setProperties(propertiesData || []);
      setSaleProperties(salePropertiesData || []);
    } catch (error) {
      console.error("Error loading owner data:", error);
      toast({ title: "Error", description: "Failed to load owner data.", variant: "destructive" });
    }
    setIsLoading(false);
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (ownerData) => {
    try {
      if (activeTab === 'rental') {
        if (editingOwner) {
          await PropertyOwner.update(editingOwner.id, ownerData);
        } else {
          await PropertyOwner.create(ownerData);
        }
        toast({ title: `Rental owner ${editingOwner ? 'updated' : 'created'}.` });
      } else { // activeTab === 'sales'
        if (editingOwner) {
          await SalePropertyOwner.update(editingOwner.id, ownerData);
        } else {
          await SalePropertyOwner.create(ownerData);
        }
        toast({ title: `Sales owner ${editingOwner ? 'updated' : 'created'}.` });
      }
      setShowForm(false);
      setEditingOwner(null);
      loadData();
    } catch (error) {
      console.error("Error saving owner:", error);
      toast({ title: "Error saving owner", variant: "destructive" });
    }
  };

  const handleDelete = async (owner) => {
    const ownerType = activeTab === 'rental' ? 'Rental' : 'Sales';
    if (window.confirm(`Are you sure you want to delete this ${ownerType} owner? This cannot be undone.`)) {
      try {
        if (activeTab === 'rental') {
          await PropertyOwner.delete(owner.id);
        } else {
          await SalePropertyOwner.delete(owner.id);
        }
        toast({ title: `${ownerType} owner deleted` });
        loadData();
      } catch (error) {
        console.error(`Error deleting ${ownerType} owner:`, error);
        toast({ title: `Error deleting ${ownerType} owner`, variant: "destructive" });
      }
    }
  };

  const handleEdit = (owner) => {
    setEditingOwner(owner);
    setShowForm(true);
  };

  const handleView = (owner) => {
    setViewingOwner(owner);
  };

  const handleAssignProperties = (owner) => {
    setAssigningOwner(owner);
  };

  const handleAssignRentalProperties = (owner) => {
    setAssigningRentalOwner(owner);
  };
  
  const handleAssignmentSubmit = async (ownerId, assignedPropertyIds) => {
      try {
        const propertiesToUpdate = saleProperties.filter(p => 
            (p.sale_property_owner_id === ownerId && !assignedPropertyIds.includes(p.id)) || 
            (p.sale_property_owner_id !== ownerId && assignedPropertyIds.includes(p.id)) ||
            (p.sale_property_owner_id === null && assignedPropertyIds.includes(p.id)) // Case for previously unassigned properties
        );

        for (const prop of propertiesToUpdate) {
            const newOwnerId = assignedPropertyIds.includes(prop.id) ? ownerId : null;
            await SaleProperty.update(prop.id, { ...prop, sale_property_owner_id: newOwnerId });
        }

        toast({ title: "Properties assigned successfully." });
        setAssigningOwner(null);
        loadData();
      } catch (error) {
        console.error("Error assigning properties:", error);
        toast({ title: "Error assigning properties", description: "Please try again.", variant: "destructive" });
      }
  };

  const handleRentalAssignmentSubmit = async (ownerId, assignedPropertyIds) => {
    try {
      const propertiesToUpdate = properties.filter(p => 
          (p.owner_id === ownerId && !assignedPropertyIds.includes(p.id)) || 
          (p.owner_id !== ownerId && assignedPropertyIds.includes(p.id)) ||
          (p.owner_id === null && assignedPropertyIds.includes(p.id))
      );

      for (const prop of propertiesToUpdate) {
          const newOwnerId = assignedPropertyIds.includes(prop.id) ? ownerId : null;
          await Property.update(prop.id, { ...prop, owner_id: newOwnerId });
      }

      toast({ title: "Rental properties assigned successfully." });
      setAssigningRentalOwner(null);
      loadData();
    } catch (error) {
      console.error("Error assigning rental properties:", error);
      toast({ title: "Error assigning properties", description: "Please try again.", variant: "destructive" });
    }
  };

  const handleAddNew = () => {
    setEditingOwner(null);
    setShowForm(true);
  };

  const getOwnerProperties = (ownerId) => properties.filter(p => p.owner_id === ownerId);
  const getSaleOwnerProperties = (ownerId) => saleProperties.filter(p => p.sale_property_owner_id === ownerId);

  const renderForm = () => {
    if (!showForm) return null;
    if (activeTab === 'rental') {
      return (
        <PropertyOwnerForm
          owner={editingOwner}
          onSubmit={handleSubmit}
          onCancel={() => { setShowForm(false); setEditingOwner(null); }}
        />
      );
    } else {
      return (
        <SalePropertyOwnerForm
          owner={editingOwner}
          onSubmit={handleSubmit}
          onCancel={() => { setShowForm(false); setEditingOwner(null); }}
        />
      );
    }
  };

  const renderContent = () => (
    <motion.div
      key="list"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800">Owners</h1>
          <p className="text-slate-600 mt-1">Manage both rental and sales property owners.</p>
        </div>
        <Button onClick={handleAddNew}>
          <Plus className="w-5 h-5 mr-2" />
          Add New {activeTab === 'rental' ? 'Rental' : 'Sales'} Owner
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => { if(!showForm) setActiveTab(value); }} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="rental">Rental Owners ({rentalOwners.length})</TabsTrigger>
          <TabsTrigger value="sales">Sales Owners ({salesOwners.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="rental" className="mt-6">
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-64 w-full" />)}
            </div>
          ) : rentalOwners.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rentalOwners.map(owner => (
                <PropertyOwnerCard
                  key={owner.id}
                  owner={owner}
                  properties={getOwnerProperties(owner.id)}
                  onEdit={() => handleEdit(owner)}
                  onDelete={() => handleDelete(owner)}
                  onView={() => handleView(owner)}
                  onAssignProperties={() => handleAssignRentalProperties(owner)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-slate-500">
              <Users className="w-12 h-12 mx-auto mb-4 text-slate-400" />
              <h3 className="font-semibold text-lg">No rental owners found.</h3>
              <p>Click "Add New Rental Owner" to get started.</p>
            </div>
          )}
        </TabsContent>
        <TabsContent value="sales" className="mt-6">
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-64 w-full" />)}
            </div>
          ) : salesOwners.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {salesOwners.map(owner => (
                <SalePropertyOwnerCard
                  key={owner.id}
                  owner={owner}
                  properties={getSaleOwnerProperties(owner.id)}
                  onEdit={() => handleEdit(owner)}
                  onDelete={() => handleDelete(owner)}
                  onAssignProperties={() => handleAssignProperties(owner)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-slate-500">
              <Users className="w-12 h-12 mx-auto mb-4 text-slate-400" />
              <h3 className="font-semibold text-lg">No sales owners found.</h3>
              <p>Click "Add New Sales Owner" to get started.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </motion.div>
  );

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          {showForm ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
            >
              {renderForm()}
            </motion.div>
          ) : (
            renderContent()
          )}
        </AnimatePresence>
        
        {viewingOwner && (
          <PropertyOwnerViewModal
            ownerData={viewingOwner}
            onClose={() => setViewingOwner(null)}
          />
        )}
        
        {assigningOwner && (
            <PropertyAssignmentModal
                owner={assigningOwner}
                properties={saleProperties}
                assignedPropertyIds={saleProperties.filter(p => p.sale_property_owner_id === assigningOwner.id).map(p => p.id)}
                onClose={() => setAssigningOwner(null)}
                onSubmit={(...args) => handleAssignmentSubmit(assigningOwner.id, ...args)}
            />
        )}
        
        {assigningRentalOwner && (
            <RentalPropertyAssignmentModal
                owner={assigningRentalOwner}
                properties={properties}
                assignedPropertyIds={properties.filter(p => p.owner_id === assigningRentalOwner.id).map(p => p.id)}
                onClose={() => setAssigningRentalOwner(null)}
                onSubmit={(...args) => handleRentalAssignmentSubmit(assigningRentalOwner.id, ...args)}
            />
        )}

      </div>
    </div>
  );
}