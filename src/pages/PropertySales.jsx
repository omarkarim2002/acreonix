
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { SaleProperty } from "@/api/entities";
import { SalesManager } from "@/api/entities";
import { SalePropertyOwner } from "@/api/entities";
import { SalesAssignment } from "@/api/entities";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Plus, Building, User as UserIcon, Heart, CheckCircle } from "lucide-react";
import PropertySaleForm from "../components/property-sales/PropertySaleForm";
import PropertySaleCard from "../components/property-sales/PropertySaleCard";
import PropertySaleFilters from "../components/property-sales/PropertySaleFilters";
import { useToast } from "@/components/ui/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCurrency } from "@/components/contexts/CurrencyContext";
import { convertCurrency, formatCurrency } from "@/components/utils/currency";

export default function PropertySales() {
  const [properties, setProperties] = useState([]);
  const [managers, setManagers] = useState([]);
  const [owners, setOwners] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  
  const [activeTab, setActiveTab] = useState('active');
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [filters, setFilters] = useState({});

  const { toast } = useToast();
  const { globalCurrency } = useCurrency();

  const loadFavorites = useCallback(() => {
    try {
      const savedFavorites = localStorage.getItem('acreonix_sale_favorites');
      if (savedFavorites) {
        setFavoriteIds(new Set(JSON.parse(savedFavorites)));
      }
    } catch (e) {
      console.error("Failed to load favorites", e);
    }
  }, []);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const [propertiesData, managersData, assignmentsData, ownersData] = await Promise.all([
        SaleProperty.list('-created_date'),
        SalesManager.list(),
        SalesAssignment.list(),
        SalePropertyOwner.list()
      ]);
      setProperties(propertiesData);
      setManagers(managersData);
      setAssignments(assignmentsData);
      setOwners(ownersData);
    } catch (error) {
      console.error("Error loading sales data:", error);
      toast({
        title: "Error",
        description: "Could not load sales data.",
        variant: "destructive"
      });
    }
    setIsLoading(false);
  }, [toast]);

  useEffect(() => {
    loadData();
    loadFavorites();
  }, [loadData, loadFavorites]);

  const handleSubmit = async (propertyData, selectedManagerIds) => {
    try {
      // Ensure currentUser.email is used for tracking creator/modifier
      const dataWithUser = { ...propertyData, created_by_user: currentUser?.email };
      
      if (editingProperty) {
        await SaleProperty.update(editingProperty.id, dataWithUser);
        
        const existingAssignments = assignments.filter(a => a.sale_property_id === editingProperty.id);
        const existingManagerIds = existingAssignments.map(a => a.sales_manager_id);

        const managersToAdd = selectedManagerIds.filter(id => !existingManagerIds.includes(id));
        const assignmentsToRemove = existingAssignments.filter(a => !selectedManagerIds.includes(a.sales_manager_id));

        await Promise.all([
          // Create new assignments
          ...managersToAdd.map(managerId => SalesAssignment.create({ sale_property_id: editingProperty.id, sales_manager_id: managerId, created_by_user: currentUser?.email })),
          // Delete assignments that are no longer selected
          ...assignmentsToRemove.map(assignment => SalesAssignment.delete(assignment.id))
        ]);

        toast({ title: "Property Updated Successfully" });
      } else {
        const newProperty = await SaleProperty.create(dataWithUser);
        // Create assignments for the newly created property
        await Promise.all(
          selectedManagerIds.map(managerId => SalesAssignment.create({
            sale_property_id: newProperty.id,
            sales_manager_id: managerId,
            created_by_user: currentUser?.email,
          }))
        );
        toast({ title: "Property Added Successfully" });
      }
      
      setShowForm(false);
      setEditingProperty(null);
      loadData(); // Refresh data to show latest state
    } catch (error) {
      console.error("Error submitting property:", error);
      toast({
        title: "Error",
        description: "Failed to submit property. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async (propertyId, propertyName) => {
    if (window.confirm(`Are you sure you want to delete "${propertyName}"?`)) {
      try {
        await SaleProperty.delete(propertyId);
        toast({ title: "Property Deleted" });
        loadData(); // Refresh data to show latest state
      } catch (error) {
          console.error("Error deleting property:", error);
        toast({
          title: "Error",
          description: "Could not delete property.",
          variant: "destructive"
        });
      }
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
      // Convert property's listing price to global currency for filtering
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
              onRefresh={loadData}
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
    </div>
  );
}
