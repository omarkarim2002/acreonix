
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, Building, User as UserIcon, Heart, CheckCircle } from "lucide-react";
import PropertySaleForm from "../components/property-sales/PropertySaleForm";
import PropertySaleCard from "../components/property-sales/PropertySaleCard";
import PropertySaleFilters from "../components/property-sales/PropertySaleFilters";
import MarkAsSoldModal from "../components/property-sales/MarkAsSoldModal";
import { useToast } from "@/components/ui/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCurrency } from "@/components/contexts/CurrencyContext";
import { convertCurrency, formatCurrency } from "@/components/utils/currency";

export default function PropertySales() {
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [sellingProperty, setSellingProperty] = useState(null);
  const [acceptedOffer, setAcceptedOffer] = useState(null);
  const [activeTab, setActiveTab] = useState('active');
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [filters, setFilters] = useState({});

  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { globalCurrency } = useCurrency();

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: salesData, isLoading } = useQuery({
    queryKey: ['salesData'],
    queryFn: async () => {
      const [propertiesData, managersData, assignmentsData, ownersData] = await Promise.all([
        base44.entities.SaleProperty.list('-created_date'),
        base44.entities.SalesManager.list(),
        base44.entities.SalesAssignment.list(),
        base44.entities.SalePropertyOwner.list()
      ]);
      return { properties: propertiesData || [], managers: managersData || [], assignments: assignmentsData || [], owners: ownersData || [] };
    },
    initialData: { properties: [], managers: [], assignments: [], owners: [] }
  });

  const { properties, managers, owners, assignments } = salesData;

  useEffect(() => {
    try {
      const savedFavorites = localStorage.getItem('acreonix_sale_favorites');
      if (savedFavorites) {
        setFavoriteIds(new Set(JSON.parse(savedFavorites)));
      }
    } catch (e) {
      console.error("Failed to load favorites", e);
    }
  }, []);

  const updatePropertyMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.SaleProperty.update(id, data),
  });

  const createPropertyMutation = useMutation({
    mutationFn: (data) => base44.entities.SaleProperty.create(data),
  });
  
  const assignmentMutation = useMutation({
    mutationFn: ({ sale_property_id, sales_manager_id }) => base44.entities.SalesAssignment.create({ sale_property_id, sales_manager_id, created_by_user: currentUser?.email }),
  });

  const deleteAssignmentMutation = useMutation({
    mutationFn: (id) => base44.entities.SalesAssignment.delete(id),
  });
  
  const createTransactionMutation = useMutation({
    mutationFn: (data) => base44.entities.Transaction.create(data)
  });

  const updateOfferMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.SaleOffer.update(id, data)
  });
  
  const deletePropertyMutation = useMutation({
    mutationFn: (id) => base44.entities.SaleProperty.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salesData'] });
      toast({ title: "Property Deleted" });
    },
    onError: (error) => {
      console.error("Error deleting property:", error);
      toast({ title: "Error", description: "Could not delete property.", variant: "destructive" });
    }
  });

  const handleSubmit = async (propertyData, selectedManagerIds) => {
    try {
      const dataWithUser = { ...propertyData, created_by_user: currentUser?.email };
      
      if (editingProperty) {
        await updatePropertyMutation.mutateAsync({ id: editingProperty.id, data: dataWithUser });
        
        const existingAssignments = assignments.filter(a => a.sale_property_id === editingProperty.id);
        const existingManagerIds = existingAssignments.map(a => a.sales_manager_id);

        const managersToAdd = selectedManagerIds.filter(id => !existingManagerIds.includes(id));
        const assignmentsToRemove = existingAssignments.filter(a => !selectedManagerIds.includes(a.sales_manager_id));

        await Promise.all([
          ...managersToAdd.map(managerId => assignmentMutation.mutateAsync({ sale_property_id: editingProperty.id, sales_manager_id: managerId })),
          ...assignmentsToRemove.map(assignment => deleteAssignmentMutation.mutateAsync(assignment.id))
        ]);

        toast({ title: "Property Updated Successfully" });
      } else {
        const newProperty = await createPropertyMutation.mutateAsync(dataWithUser);
        await Promise.all(
          selectedManagerIds.map(managerId => assignmentMutation.mutateAsync({
            sale_property_id: newProperty.id,
            sales_manager_id: managerId,
          }))
        );
        toast({ title: "Property Added Successfully" });
      }
      
      queryClient.invalidateQueries({ queryKey: ['salesData'] });
      setShowForm(false);
      setEditingProperty(null);
    } catch (error) {
      console.error("Error submitting property:", error);
      toast({ title: "Error", description: "Failed to submit property.", variant: "destructive" });
    }
  };

  const handleFinalizeSale = async (saleDetails) => {
    if (!sellingProperty) return;
    
    try {
      await updatePropertyMutation.mutateAsync({
        id: sellingProperty.id,
        data: {
          status: 'sold',
          sold_price: parseFloat(saleDetails.sold_price),
          sold_date: saleDetails.sold_date,
          final_buyer_name: saleDetails.final_buyer_name,
          sale_attachments: saleDetails.attachments,
          modified_by_user: currentUser?.email,
        }
      });

      await createTransactionMutation.mutateAsync({
        sale_property_id: sellingProperty.id,
        transaction_context: 'sale',
        type: 'income',
        category: 'sale_proceeds',
        description: `Sale of property: ${sellingProperty.name}`,
        amount: parseFloat(saleDetails.sold_price),
        date: saleDetails.sold_date,
        currency: saleDetails.currency,
        payment_method: saleDetails.payment_method,
        status: saleDetails.transaction_status,
        cheque_due_date: saleDetails.cheque_due_date || null,
        reference_number: saleDetails.reference_number,
        created_by_user: currentUser?.email,
      });

      if (acceptedOffer) {
        await updateOfferMutation.mutateAsync({ id: acceptedOffer.id, data: { status: 'accepted' } });
      }

      toast({ title: "Sale Finalized!", description: "Property marked as sold and transaction created." });
      setSellingProperty(null);
      setAcceptedOffer(null);
      queryClient.invalidateQueries({ queryKey: ['salesData'] });
    } catch (error) {
      console.error("Error finalizing sale:", error);
      toast({ title: "Error", description: "Failed to finalize the sale.", variant: "destructive" });
    }
  };

  const handleDelete = (propertyId, propertyName) => {
    if (window.confirm(`Are you sure you want to delete "${propertyName}"?`)) {
      deletePropertyMutation.mutate(propertyId);
    }
  };

  const handleAcceptOffer = (offer) => {
    const propertyToSell = properties.find(p => p.id === offer.sale_property_id);
    if (propertyToSell) {
      setAcceptedOffer(offer);
      setSellingProperty(propertyToSell);
    } else {
      toast({
        title: "Error",
        description: "Could not find the associated property.",
        variant: "destructive"
      });
    }
  };

  const handleResetFilters = () => {
    setFilters({});
  };

  const filteredProperties = useMemo(() => {
    let baseProps;

    if (activeTab === 'active') {
      baseProps = properties.filter(p => p.status === 'active' || p.status === 'pending');
    } else if (activeTab === 'sold') {
      baseProps = properties.filter(p => p.status === 'sold');
    } else if (activeTab === 'favorites') {
      baseProps = properties.filter(p => favoriteIds.has(p.id));
    } else {
      baseProps = [];
    }

    return baseProps.filter(p => {
      const convertedPrice = p.listing_price ? convertCurrency(p.listing_price, p.currency, globalCurrency) : null;

      return (
        (!filters.country || p.country === filters.country) &&
        (!filters.city || p.city?.toLowerCase().includes(filters.city.toLowerCase())) &&
        (!filters.property_type || p.property_type === filters.property_type) &&
        (!filters.min_price || (convertedPrice !== null && convertedPrice >= parseFloat(filters.min_price))) &&
        (!filters.max_price || (convertedPrice !== null && convertedPrice <= parseFloat(filters.max_price))) &&
        (!filters.bedrooms || p.bedrooms >= parseInt(filters.bedrooms))
      );
    });
  }, [properties, filters, activeTab, favoriteIds, globalCurrency]);

  const renderPropertyList = (props) => {
    if (isLoading) {
      return (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-96 w-full" />)}
        </div>
      );
    }
    if (props.length > 0) {
      return (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {props.map(property => (
            <PropertySaleCard
              key={property.id}
              property={property}
              owner={owners.find(o => o.id === property.sale_property_owner_id)}
              managers={assignments
                .filter(a => a.sale_property_id === property.id)
                .map(a => managers.find(m => m.id === a.sales_manager_id))
                .filter(Boolean)}
              onEdit={() => { setEditingProperty(property); setShowForm(true); }}
              onDelete={() => handleDelete(property.id, property.name)}
              onMarkAsSold={() => setSellingProperty(property)}
              onAcceptOffer={handleAcceptOffer}
              onRefresh={() => queryClient.invalidateQueries({ queryKey: ['salesData'] })}
              globalCurrency={globalCurrency}
              convertCurrency={convertCurrency}
              formatCurrency={formatCurrency}
            />
          ))}
        </div>
      );
    }
    return <p className="text-center py-12 text-slate-500">No properties found in this category.</p>;
  };

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
              Properties for Sale
            </h1>
            <p className="text-slate-600 font-medium">
              Manage your property sales listings and track their progress.
            </p>
          </div>
          {!showForm && (
            <Button onClick={() => { setEditingProperty(null); setShowForm(true); }}>
              <Plus className="w-4 h-4 mr-2" />
              Add Property for Sale
            </Button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {showForm ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <PropertySaleForm
                property={editingProperty}
                owners={owners}
                managers={managers}
                onSubmit={handleSubmit}
                onCancel={() => { setShowForm(false); setEditingProperty(null); }}
                assignments={assignments}
              />
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3 max-w-md mb-4">
                  <TabsTrigger value="active">
                    <Building className="w-4 h-4 mr-2" />
                    Active Properties
                  </TabsTrigger>
                   <TabsTrigger value="sold">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Sold Properties
                  </TabsTrigger>
                  <TabsTrigger value="favorites">
                    <Heart className="w-4 h-4 mr-2" />
                    Favorites ({favoriteIds.size})
                  </TabsTrigger>
                </TabsList>
                
                <PropertySaleFilters 
                  filters={filters} 
                  setFilters={setFilters} 
                  onReset={handleResetFilters} 
                  globalCurrency={globalCurrency}
                />

                <TabsContent value="active">
                  {renderPropertyList(filteredProperties)}
                </TabsContent>
                <TabsContent value="sold">
                  {renderPropertyList(filteredProperties)}
                </TabsContent>
                <TabsContent value="favorites">
                  {renderPropertyList(filteredProperties)}
                </TabsContent>
              </Tabs>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <MarkAsSoldModal
        isOpen={!!sellingProperty}
        onClose={() => { setSellingProperty(null); setAcceptedOffer(null); }}
        property={sellingProperty}
        offer={acceptedOffer}
        onSubmit={handleFinalizeSale}
      />
    </div>
  );
}
