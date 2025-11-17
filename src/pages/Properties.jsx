
import { useState, useEffect, useMemo, useCallback } from 'react';
// import { base44 } from '@/api/base44Client'; // Removed - using backend APIs
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// Rental-related entities
import { Property } from '@/api/entities';
import { PropertyOwner } from '@/api/entities';
import { Building as BuildingEntity } from '@/api/entities';
import { PropertyShare } from '@/api/entities';
import { PropertyManager } from '@/api/entities'; // New import for PropertyManager

// Sales-related entities
import { SaleProperty } from '@/api/entities';
import { SalesManager } from '@/api/entities';
import { SalesAssignment } from '@/api/entities';
import { SalePropertyOwner } from '@/api/entities'; // Fixed: Added 'from' keyword
import { Transaction } from '@/api/entities'; // For finalizing sale
import { ManagementFee } from '@/api/entities'; // New import for ManagementFee

// Common entities
import { User } from '@/api/entities';

// UI Components
import { Button } from '@/components/ui/button';
import { Plus, Share2, Building as BuildingIcon, CheckCircle, Clock, Heart, Users } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion'; // Corrected import syntax
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrency } from "@/components/contexts/CurrencyContext";
import { convertCurrency, formatCurrency } from "@/components/utils/currency";

// Rental Components
import PropertyForm from '../components/properties/PropertyForm';
import PropertyCard from '../components/properties/PropertyCard';
import PropertyFilters from '../components/properties/PropertyFilters';
import PropertyViewModal from '../components/properties/PropertyViewModal';
import SharePropertyDialog from '../components/properties/SharePropertyDialog';
import SharedByMe from '../components/properties/SharedByMe';
import SharedToMe from '../components/properties/SharedToMe';

// Sales Components
import PropertySaleForm from "../components/property-sales/PropertySaleForm";
import PropertySaleCard from "../components/property-sales/PropertySaleCard";
import PropertySaleFilters from "../components/property-sales/PropertySaleFilters";
import MarkAsSoldModal from "../components/property-sales/MarkAsSoldModal";


export default function Properties() {
  const [activeMainTab, setActiveMainTab] = useState('rentals');
  const { toast } = useToast();
  const { globalCurrency } = useCurrency();
  const queryClient = useQueryClient();

  const { data: currentUser, isLoading: isLoadingUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => User.me(),
  });
  
  // =================================================================
  // RENTAL PROPERTIES STATE & LOGIC
  // =================================================================
  const [rentalProperties, setRentalProperties] = useState([]);
  const [propertyOwners, setPropertyOwners] = useState([]);
  const [rentalManagers, setRentalManagers] = useState([]); // New state for rental managers
  const [managementFees, setManagementFees] = useState([]); // New state for management fees
  const [buildings, setBuildings] = useState([]);
  const [shares, setShares] = useState([]);
  const [isRentalLoading, setIsRentalLoading] = useState(true);
  const [showRentalForm, setShowRentalForm] = useState(false);
  const [editingRentalProperty, setEditingRentalProperty] = useState(null);
  const [viewingRentalProperty, setViewingRentalProperty] = useState(null);
  const [sharingRentalProperty, setSharingRentalProperty] = useState(null);
  const [rentalFilters, setRentalFilters] = useState({
    search: '', status: 'all', propertyType: 'all', ownerId: 'all', buildingId: 'all',
  });

  const loadRentalData = useCallback(async () => {
    setIsRentalLoading(true);
    try {
      const [propertiesData, ownersData, buildingsData, sharesData, managersData, feesData] = await Promise.all([
        Property.list('-created_date'),
        PropertyOwner.list('-created_date'),
        BuildingEntity.list('-created_date'),
        PropertyShare.list(),
        PropertyManager.list(), // Fetch Property Managers
        ManagementFee.list() // Fetch Management Fees
      ]);
      setRentalProperties(propertiesData || []);
      setPropertyOwners(ownersData || []);
      setBuildings(buildingsData || []);
      setShares(sharesData || []);
      setRentalManagers(managersData || []);
      setManagementFees(feesData || []);
    } catch (error) {
      console.error("Error loading rental data:", error);
      toast({ title: "Error", description: "Failed to load rental properties.", variant: "destructive" });
    }
    setIsRentalLoading(false);
  }, [toast]);

  useEffect(() => {
    loadRentalData();
    const urlParams = new URLSearchParams(window.location.search);
    const ownerIdFromUrl = urlParams.get('ownerId');
    if (ownerIdFromUrl) {
      setRentalFilters(prevFilters => ({ ...prevFilters, ownerId: ownerIdFromUrl }));
    }
  }, [loadRentalData]);
  
  const handleRentalSubmit = async (propertyData) => {
    try {
      const dataWithUser = { ...propertyData, created_by_user: currentUser?.email };
      if (editingRentalProperty) {
        await Property.update(editingRentalProperty.id, dataWithUser);
        toast({ title: 'Property Updated', description: 'The property has been successfully updated.' });
      } else {
        await Property.create(dataWithUser);
        toast({ title: 'Property Added', description: 'A new property has been added to your portfolio.' });
      }
      setShowRentalForm(false);
      setEditingRentalProperty(null);
      await loadRentalData();
    } catch (error) {
      console.error("Error saving rental property:", error);
      toast({ title: 'Error', description: 'Failed to save the property.', variant: 'destructive' });
    }
  };

  const handleSaveCommission = async (commissionData) => {
    try {
        if (commissionData.id) {
            await ManagementFee.update(commissionData.id, commissionData);
            toast({ title: "Commission updated successfully!" });
        } else {
            await ManagementFee.create(commissionData);
            toast({ title: "Commission set successfully!" });
        }
        loadRentalData(); // Refresh fees
    } catch (error) {
        console.error("Failed to save commission:", error);
        toast({ title: "Error", description: "Could not save commission details.", variant: "destructive" });
    }
  };

  const handleRentalDelete = async (propertyId) => {
    if (window.confirm("Are you sure you want to delete this property? This action cannot be undone.")) {
      try {
        await Property.delete(propertyId);
        toast({ title: 'Property Deleted', description: 'The property has been permanently removed.' });
        loadRentalData();
      } catch (error) {
        console.error("Error deleting property:", error);
        toast({ title: 'Error', description: 'Failed to delete the property.', variant: 'destructive' });
      }
    }
  };
  
  const handleRentalShareSubmit = async (shareData) => {
    try {
      await PropertyShare.create({
        ...shareData,
        shared_by_email: currentUser.email,
        shared_by_name: currentUser.full_name,
        property_name: sharingRentalProperty.name,
      });
      toast({ title: 'Invitation Sent' });
      setSharingRentalProperty(null);
      loadRentalData();
    } catch (error) {
      console.error('Error sharing property:', error);
      toast({ title: 'Error', description: 'Failed to share the property.', variant: 'destructive' });
    }
  };

  const handleAcceptShare = async (share) => {
    try {
      await PropertyShare.update(share.id, { ...share, status: 'accepted' });
      toast({ title: 'Share Accepted' });
      loadRentalData();
    } catch (error) {
      console.error("Error accepting share:", error);
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleDeclineShare = async (share) => {
    try {
      await PropertyShare.update(share.id, { ...share, status: 'declined' });
      toast({ title: 'Share Declined' });
      loadRentalData();
    } catch (error) {
      console.error("Error declining share:", error);
      toast({ title: 'Error', variant: 'destructive' });
    }
  };
  
  const filteredRentalProperties = useMemo(() => {
    return rentalProperties.filter(p => {
      const searchLower = rentalFilters.search.toLowerCase();
      const matchesSearch = p.name.toLowerCase().includes(searchLower) || p.address.toLowerCase().includes(searchLower);
      const matchesStatus = rentalFilters.status === 'all' || p.status === rentalFilters.status;
      const matchesType = rentalFilters.propertyType === 'all' || p.property_type === rentalFilters.propertyType;
      const matchesOwner = rentalFilters.ownerId === 'all' || p.owner_id === rentalFilters.ownerId;
      const matchesBuilding = rentalFilters.buildingId === 'all' || p.building_id === rentalFilters.buildingId;
      const isOwned = p.created_by_user === currentUser?.email;
      const isSharedToMe = shares.some(s => s.property_id === p.id && s.shared_with_email === currentUser?.email && s.status === 'accepted');
      return (isOwned || isSharedToMe) && matchesSearch && matchesStatus && matchesType && matchesOwner && matchesBuilding;
    });
  }, [rentalProperties, rentalFilters, shares, currentUser]);

  // =================================================================
  // SALES PROPERTIES STATE & LOGIC
  // =================================================================
  const [showSalesForm, setShowSalesForm] = useState(false);
  const [editingSaleProperty, setEditingSaleProperty] = useState(null);
  const [sellingProperty, setSellingProperty] = useState(null);
  const [acceptedOffer, setAcceptedOffer] = useState(null);
  const [activeSalesTab, setActiveSalesTab] = useState('active');
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [salesFilters, setSalesFilters] = useState({});

  const { data: salesData, isLoading: isSalesLoading } = useQuery({
    queryKey: ['salesData'],
    queryFn: async () => {
      const [propertiesData, managersData, assignmentsData, ownersData] = await Promise.all([
        SaleProperty.list('-created_date'),
        SalesManager.list(),
        SalesAssignment.list(),
        SalePropertyOwner.list()
      ]);
      return { properties: propertiesData || [], managers: managersData || [], assignments: assignmentsData || [], owners: ownersData || [] };
    },
    initialData: { properties: [], managers: [], assignments: [], owners: [] }
  });

  const { properties: saleProperties, managers: salesManagers, owners: salePropertyOwners, assignments: salesAssignments } = salesData;

  useEffect(() => {
    try {
      const savedFavorites = localStorage.getItem('acreonix_sale_favorites');
      if (savedFavorites) setFavoriteIds(new Set(JSON.parse(savedFavorites)));
    } catch (e) { console.error("Failed to load favorites", e); }
  }, []);

  const updateSalePropertyMutation = useMutation({ mutationFn: ({ id, data }) => SaleProperty.update(id, data) });
  const createSalePropertyMutation = useMutation({ mutationFn: (data) => SaleProperty.create(data) });
  const assignmentMutation = useMutation({ mutationFn: (data) => SalesAssignment.create(data) });
  const deleteAssignmentMutation = useMutation({ mutationFn: (id) => SalesAssignment.delete(id) });
  const createTransactionMutation = useMutation({ mutationFn: (data) => Transaction.create(data) });
  // const updateOfferMutation = useMutation({ mutationFn: ({ id, data }) => SaleOffer.update(id, data) }); // TODO: Implement SaleOffer API
  const deleteSalePropertyMutation = useMutation({
    mutationFn: (id) => SaleProperty.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salesData'] });
      toast({ title: "Property Deleted" });
    },
    onError: () => toast({ title: "Error", variant: "destructive" }),
  });
  
  const handleSaleSubmit = async (propertyData, selectedManagerIds) => {
    try {
      const dataWithUser = { ...propertyData, created_by_user: currentUser?.email };
      if (editingSaleProperty) {
        await updateSalePropertyMutation.mutateAsync({ id: editingSaleProperty.id, data: dataWithUser });
        const existingAssignments = salesAssignments.filter(a => a.sale_property_id === editingSaleProperty.id);
        const existingManagerIds = existingAssignments.map(a => a.sales_manager_id);
        const managersToAdd = selectedManagerIds.filter(id => !existingManagerIds.includes(id));
        const assignmentsToRemove = existingAssignments.filter(a => !selectedManagerIds.includes(a.sales_manager_id));
        await Promise.all([
          ...managersToAdd.map(managerId => assignmentMutation.mutateAsync({ sale_property_id: editingSaleProperty.id, sales_manager_id: managerId, created_by_user: currentUser?.email })),
          ...assignmentsToRemove.map(assignment => deleteAssignmentMutation.mutateAsync(assignment.id))
        ]);
        toast({ title: "Property Updated" });
      } else {
        const newProperty = await createSalePropertyMutation.mutateAsync(dataWithUser);
        await Promise.all(selectedManagerIds.map(managerId => assignmentMutation.mutateAsync({ sale_property_id: newProperty.id, sales_manager_id: managerId, created_by_user: currentUser?.email })));
        toast({ title: "Property Added" });
      }
      queryClient.invalidateQueries({ queryKey: ['salesData'] });
      setShowSalesForm(false);
      setEditingSaleProperty(null);
    } catch (error) {
      console.error("Error submitting sale property:", error);
      toast({ title: "Error", variant: "destructive" });
    }
  };

  const handleCreateSaleFromRental = async (rentalProperty) => {
    if (rentalProperty.sale_property_id) {
      toast({ title: "Already Listed", description: "This property is already linked to a sales listing." });
      return;
    }
    try {
      const newSaleData = {
        name: rentalProperty.name,
        address: rentalProperty.address,
        city: rentalProperty.city,
        country: rentalProperty.country,
        property_type: rentalProperty.property_type,
        bedrooms: rentalProperty.bedrooms,
        bathrooms: rentalProperty.bathrooms,
        square_footage: rentalProperty.square_footage,
        description: rentalProperty.description,
        images: rentalProperty.images || [],
        listing_price: 0, // Default price, user should edit
        currency: rentalProperty.currency,
        status: 'active',
        created_by_user: currentUser?.email,
      };
      
      const newSaleProperty = await createSalePropertyMutation.mutateAsync(newSaleData);
      
      await updateSalePropertyMutation.mutateAsync({ id: newSaleProperty.id, data: { rental_property_id: rentalProperty.id } });
      await Property.update(rentalProperty.id, { ...rentalProperty, sale_property_id: newSaleProperty.id });
      
      toast({ title: "Sales Listing Created", description: `"${rentalProperty.name}" is now listed for sale. Please edit the listing to set a price.` });
      queryClient.invalidateQueries({ queryKey: ['salesData'] });
      loadRentalData();
    } catch (error) {
      console.error("Error creating sale from rental:", error);
      toast({ title: "Error", description: "Could not create sales listing.", variant: "destructive" });
    }
  };

  const handleCreateRentalFromSale = async (saleProperty) => {
    if (saleProperty.rental_property_id) {
      toast({ title: "Already Listed", description: "This property is already linked to a rental listing." });
      return;
    }
    try {
      const newRentalData = {
        name: saleProperty.name,
        address: saleProperty.address,
        city: saleProperty.city,
        country: saleProperty.country,
        property_type: saleProperty.property_type,
        bedrooms: saleProperty.bedrooms,
        bathrooms: saleProperty.bathrooms,
        square_footage: saleProperty.square_footage,
        description: saleProperty.description,
        images: saleProperty.images || [],
        annual_rent: 0, // Default rent, user should edit
        currency: saleProperty.currency,
        status: 'vacant',
        created_by_user: currentUser?.email,
      };

      const newRentalProperty = await Property.create(newRentalData);
      
      await Property.update(newRentalProperty.id, { ...newRentalProperty, sale_property_id: saleProperty.id });
      await updateSalePropertyMutation.mutateAsync({ id: saleProperty.id, data: { rental_property_id: newRentalProperty.id } });

      toast({ title: "Rental Listing Created", description: `"${saleProperty.name}" is now listed for rent. Please edit the listing to set a rent amount.` });
      queryClient.invalidateQueries({ queryKey: ['salesData'] });
      loadRentalData();
    } catch (error) {
      console.error("Error creating rental from sale:", error);
      toast({ title: "Error", description: "Could not create rental listing.", variant: "destructive" });
    }
  };

  const handleFinalizeSale = async (saleDetails) => {
    if (!sellingProperty) return;
    try {
      await updateSalePropertyMutation.mutateAsync({
        id: sellingProperty.id,
        data: { status: 'sold', sold_price: parseFloat(saleDetails.sold_price), sold_date: saleDetails.sold_date, final_buyer_name: saleDetails.final_buyer_name, sale_attachments: saleDetails.attachments, modified_by_user: currentUser?.email }
      });
      await createTransactionMutation.mutateAsync({
        sale_property_id: sellingProperty.id, transaction_context: 'sale', type: 'income', category: 'sale_proceeds', description: `Sale of property: ${sellingProperty.name}`, amount: parseFloat(saleDetails.sold_price), date: saleDetails.sold_date, currency: saleDetails.currency, payment_method: saleDetails.payment_method, status: saleDetails.transaction_status, created_by_user: currentUser?.email,
      });
      if (acceptedOffer) {
        // TODO: Implement SaleOffer.update API
        // await updateOfferMutation.mutateAsync({ id: acceptedOffer.id, data: { status: 'accepted' } });
        console.log('Offer accepted:', acceptedOffer.id);
      }
      toast({ title: "Sale Finalized!" });
      setSellingProperty(null);
      setAcceptedOffer(null);
      queryClient.invalidateQueries({ queryKey: ['salesData'] });
    } catch (error) {
      console.error("Error finalizing sale:", error);
      toast({ title: "Error", variant: "destructive" });
    }
  };

  const handleSaleDelete = (propertyId, propertyName) => {
    if (window.confirm(`Are you sure you want to delete "${propertyName}"?`)) {
      deleteSalePropertyMutation.mutate(propertyId);
    }
  };
  
  const handleAcceptOffer = (offer) => {
    const propertyToSell = saleProperties.find(p => p.id === offer.sale_property_id);
    if (propertyToSell) {
      setAcceptedOffer(offer);
      setSellingProperty(propertyToSell);
    } else {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  const filteredSaleProperties = useMemo(() => {
    let baseProps;
    if (activeSalesTab === 'active') baseProps = saleProperties.filter(p => p.status === 'active' || p.status === 'pending');
    else if (activeSalesTab === 'sold') baseProps = saleProperties.filter(p => p.status === 'sold');
    else if (activeSalesTab === 'favorites') baseProps = saleProperties.filter(p => favoriteIds.has(p.id));
    else baseProps = [];

    return baseProps.filter(p => {
      const convertedPrice = p.listing_price ? convertCurrency(p.listing_price, p.currency, globalCurrency) : null;
      return (
        (!salesFilters.country || p.country === salesFilters.country) &&
        (!salesFilters.city || p.city?.toLowerCase().includes(salesFilters.city.toLowerCase())) &&
        (!salesFilters.property_type || p.property_type === salesFilters.property_type) &&
        (!salesFilters.min_price || (convertedPrice !== null && convertedPrice >= parseFloat(salesFilters.min_price))) &&
        (!salesFilters.max_price || (convertedPrice !== null && convertedPrice <= parseFloat(salesFilters.max_price))) &&
        (!salesFilters.bedrooms || p.bedrooms >= parseInt(salesFilters.bedrooms))
      );
    });
  }, [saleProperties, salesFilters, activeSalesTab, favoriteIds, globalCurrency]);

  const isLoading = isLoadingUser || isRentalLoading || isSalesLoading;

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">Properties</h1>
            <p className="text-slate-600 font-medium">Manage your rental portfolio and sales listings.</p>
          </div>
          <Button onClick={() => {
            if (activeMainTab === 'rentals') {
              setEditingRentalProperty(null); setShowRentalForm(true);
            } else {
              setEditingSaleProperty(null); setShowSalesForm(true);
            }
          }}>
            <Plus className="w-5 h-5 mr-2" />
            Add {activeMainTab === 'rentals' ? 'Rental Property' : 'Sale Listing'}
          </Button>
        </div>

        <Tabs value={activeMainTab} onValueChange={setActiveMainTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-sm">
            <TabsTrigger value="rentals">For Rent</TabsTrigger>
            <TabsTrigger value="sales">For Sale</TabsTrigger>
          </TabsList>
          
          {/* RENTALS CONTENT */}
          <TabsContent value="rentals" className="mt-6">
            <AnimatePresence mode="wait">
              {showRentalForm ? (
                <motion.div key="rental-form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <PropertyForm 
                    property={editingRentalProperty} 
                    owners={propertyOwners} // Renamed propertyOwners to owners as per outline
                    buildings={buildings}
                    managers={rentalManagers} // New prop
                    managementFees={managementFees} // New prop
                    onSubmit={handleRentalSubmit} 
                    onCancel={() => { setShowRentalForm(false); setEditingRentalProperty(null); }}
                    onSaveCommission={handleSaveCommission} // New prop
                  />
                </motion.div>
              ) : (
                <motion.div key="rental-list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                   <Tabs defaultValue="my-properties" className="w-full">
                      <TabsList className="grid w-full grid-cols-3">
                          <TabsTrigger value="my-properties"><BuildingIcon className="w-4 h-4 mr-2" />My Properties ({filteredRentalProperties.length})</TabsTrigger>
                          <TabsTrigger value="shared-by-me"><Share2 className="w-4 h-4 mr-2" />Shared By Me</TabsTrigger>
                          <TabsTrigger value="shared-to-me"><CheckCircle className="w-4 h-4 mr-2" />Shared To Me</TabsTrigger>
                      </TabsList>
                      <TabsContent value="my-properties" className="space-y-6">
                          <PropertyFilters filters={rentalFilters} setFilters={setRentalFilters} propertyOwners={propertyOwners} buildings={buildings} onClearAll={() => setRentalFilters({search: '', status: 'all', propertyType: 'all', ownerId: 'all', buildingId: 'all'})} />
                          {isRentalLoading ? (
                              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-96 w-full" />)}</div>
                          ) : filteredRentalProperties.length > 0 ? (
                              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                  {filteredRentalProperties.map(p => <PropertyCard key={p.id} property={p} propertyOwners={propertyOwners} buildings={buildings} managerName={rentalManagers.find(m => m.id === p.manager_id)?.name} onEdit={(prop) => {setEditingRentalProperty(prop); setShowRentalForm(true);}} onDelete={handleRentalDelete} onView={setViewingRentalProperty} onShare={setSharingRentalProperty} onCreateSaleListing={handleCreateSaleFromRental} />)}
                              </div>
                          ) : (
                              <div className="text-center py-12"><BuildingIcon className="w-16 h-16 mx-auto mb-4 text-slate-300" /><h3 className="text-xl font-semibold text-slate-600">No properties found</h3></div>
                          )}
                      </TabsContent>
                      <TabsContent value="shared-by-me"><SharedByMe shares={shares.filter(s => s.shared_by_email === currentUser?.email)} /></TabsContent>
                      <TabsContent value="shared-to-me"><SharedToMe shares={shares.filter(s => s.shared_with_email === currentUser?.email)} onAccept={handleAcceptShare} onDecline={handleDeclineShare} /></TabsContent>
                  </Tabs>
                </motion.div>
              )}
            </AnimatePresence>
          </TabsContent>
          
          {/* SALES CONTENT */}
          <TabsContent value="sales" className="mt-6">
            <AnimatePresence mode="wait">
              {showSalesForm ? (
                <motion.div key="sales-form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <PropertySaleForm property={editingSaleProperty} owners={salePropertyOwners} managers={salesManagers} onSubmit={handleSaleSubmit} onCancel={() => { setShowSalesForm(false); setEditingSaleProperty(null); }} assignments={salesAssignments} />
                </motion.div>
              ) : (
                <motion.div key="sales-list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Tabs value={activeSalesTab} onValueChange={setActiveSalesTab} className="w-full">
                      <TabsList className="grid w-full grid-cols-3 max-w-md mb-4">
                          <TabsTrigger value="active"><BuildingIcon className="w-4 h-4 mr-2" />Active</TabsTrigger>
                          <TabsTrigger value="sold"><CheckCircle className="w-4 h-4 mr-2" />Sold</TabsTrigger>
                          <TabsTrigger value="favorites"><Heart className="w-4 h-4 mr-2" />Favorites ({favoriteIds.size})</TabsTrigger>
                      </TabsList>
                      <PropertySaleFilters filters={salesFilters} setFilters={setSalesFilters} onReset={() => setSalesFilters({})} globalCurrency={globalCurrency} />
                      
                      {isSalesLoading ? (
                          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-96 w-full" />)}</div>
                      ) : filteredSaleProperties.length > 0 ? (
                          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredSaleProperties.map(p => <PropertySaleCard key={p.id} property={p} owner={salePropertyOwners.find(o => o.id === p.sale_property_owner_id)} managers={salesAssignments.filter(a => a.sale_property_id === p.id).map(a => salesManagers.find(m => m.id === a.sales_manager_id)).filter(Boolean)} onEdit={() => { setEditingSaleProperty(p); setShowSalesForm(true); }} onDelete={() => handleSaleDelete(p.id, p.name)} onMarkAsSold={() => setSellingProperty(p)} onAcceptOffer={handleAcceptOffer} onRefresh={() => queryClient.invalidateQueries({ queryKey: ['salesData'] })} globalCurrency={globalCurrency} convertCurrency={convertCurrency} formatCurrency={formatCurrency} onCreateRentalListing={handleCreateRentalFromSale} />)}
                          </div>
                      ) : (
                          <div className="text-center py-12"><Users className="w-12 h-12 mx-auto mb-4 text-slate-400" /><h3 className="font-semibold text-lg">No properties found in this category.</h3></div>
                      )}
                  </Tabs>
                </motion.div>
              )}
            </AnimatePresence>
          </TabsContent>
        </Tabs>

        {/* Modals */}
        {viewingRentalProperty && <PropertyViewModal property={viewingRentalProperty} propertyOwner={propertyOwners.find(o => o.id === viewingRentalProperty.owner_id)} building={buildings.find(b => b.id === viewingRentalProperty.building_id)} onClose={() => setViewingRentalProperty(null)} onEdit={(prop) => {setEditingRentalProperty(prop); setShowRentalForm(true);}} />}
        {sharingRentalProperty && <SharePropertyDialog property={sharingRentalProperty} onShare={handleRentalShareSubmit} onCancel={() => setSharingRentalProperty(null)} />}
        <MarkAsSoldModal isOpen={!!sellingProperty} onClose={() => { setSellingProperty(null); setAcceptedOffer(null); }} property={sellingProperty} offer={acceptedOffer} onSubmit={handleFinalizeSale} />
      </div>
    </div>
  );
}
