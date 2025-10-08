
import React, { useState, useEffect, useCallback } from "react";
import { Tenant } from "@/api/entities";
import { Property } from "@/api/entities";
import { PropertyShare } from "@/api/entities";
import { TenantMoveOut } from "@/api/entities";
import { User } from "@/api/entities";
import { Transaction } from "@/api/entities";
import { Lease } from "@/api/entities";
import { ImportantDate } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Users, Search, UserCheck, UserX } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useToast } from "@/components/ui/use-toast"; // Changed import to useToast hook
import { format } from "date-fns";

import TenantForm from "../components/tenants/TenantForm";
import TenantCard from "../components/tenants/TenantCard";
import TenantFilters from "../components/tenants/TenantFilters";
import MoveOutForm from "../components/tenants/MoveOutForm";
import TenantMoveOutDetailsModal from "../components/tenants/TenantMoveOutDetailsModal";
import TenantReactivationModal from "../components/tenants/TenantReactivationModal";
import TenantViewModal from "../components/tenants/TenantViewModal";
import ChequePromptModal from "../components/tenants/ChequePromptModal";
import LeaseCreationPrompt from "../components/tenants/LeaseCreationPrompt";
import MoveOutReportModal from "../components/tenants/MoveOutReportModal";
import { createPageUrl } from "@/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Tenants() {
  const [tenants, setTenants] = useState([]);
  const [properties, setProperties] = useState([]);
  const [leases, setLeases] = useState([]);
  const [tenantMoveOuts, setTenantMoveOuts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTenant, setEditingTenant] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    property: 'all',
    moveInMonth: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('active');
  const [processingMoveOut, setProcessingMoveOut] = useState(null);
  const [reactivatingTenant, setReactivatingTenant] = useState(null);
  const [viewingTenant, setViewingTenant] = useState(null);
  const [viewingReport, setViewingReport] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [showChequePrompt, setShowChequePrompt] = useState(false);
  const [chequePromptData, setChequePromptData] = useState(null);
  const [leasePromptTenant, setLeasePromptTenant] = useState(null);
  const [showReactivationPrompt, setShowReactivationPrompt] = useState(false);
  const [tenantToReactivate, setTenantToReactivate] = useState(null);
  const [showCapacityPrompt, setShowCapacityPrompt] = useState(false);
  const [propertyToUpdate, setPropertyToUpdate] = useState(null);
  const [isGeneratingTransactions, setIsGeneratingTransactions] = useState(false);

  const { toast } = useToast(); // Added useToast hook

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const userEmail = user.email;

      const [tenantsData, propertiesData, moveOutsData, sharesData, leasesData] = await Promise.all([
        Tenant.list('-created_date'),
        Property.list('-created_date'),
        TenantMoveOut.list('-created_date'),
        PropertyShare.list(),
        Lease.list('-created_date')
      ]);

      const ownProperties = propertiesData.filter(p => p.created_by_user === userEmail);
      const acceptedShares = sharesData.filter(s => s.shared_with_email === userEmail && s.status === 'accepted');
      const sharedPropertyIds = acceptedShares.map(s => s.property_id);
      const sharedProperties = propertiesData.filter(p => sharedPropertyIds.includes(p.id));

      const accessibleProperties = [...ownProperties, ...sharedProperties].filter((p, index, arr) =>
        arr.findIndex(prop => prop.id === p.id) === index
      );
      const accessiblePropertyIds = accessibleProperties.map(p => p.id);

      const userTenants = tenantsData.filter(t => accessiblePropertyIds.includes(t.property_id));
      const userMoveOuts = moveOutsData.filter(m => accessiblePropertyIds.includes(m.property_id));
      const userLeases = leasesData.filter(l => accessiblePropertyIds.includes(l.property_id));

      setTenants(userTenants);
      setProperties(accessibleProperties);
      setTenantMoveOuts(userMoveOuts);
      setLeases(userLeases);
    } catch (error) {
      console.error("Error loading data:", error);
      setTenants([]);
      setProperties([]);
      setTenantMoveOuts([]);
      setLeases([]);
      toast({
        title: "Error loading data",
        description: "Failed to load tenants and related information.",
        variant: "destructive",
      });
    }
    setIsLoading(false);
  }, []); // Removed toast from dependencies as it's now a stable function from useToast

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePropertySelect = (propertyId) => {
    const property = properties.find(p => p.id === propertyId);
    if (property && (property.current_tenant_count || 0) >= (property.max_tenants || 1)) {
      setPropertyToUpdate(property);
      setShowCapacityPrompt(true);
    }
  };

  const handleIncreaseCapacity = async () => {
    if (!propertyToUpdate) return;
    try {
      await Property.update(propertyToUpdate.id, { max_tenants: (propertyToUpdate.max_tenants || 1) + 1 });
      toast({
        title: "Capacity Increased",
        description: `The maximum number of tenants for "${propertyToUpdate.name}" has been increased.`,
      });
      loadData();
    } catch (error) {
      console.error("Error increasing property capacity:", error);
      toast({
        title: "Error",
        description: "Failed to increase property capacity.",
        variant: "destructive",
      });
    }
    setShowCapacityPrompt(false);
    setPropertyToUpdate(null);
  };

  const handleSubmit = async (tenantData) => {
    try {
      const selectedProperty = properties.find(p => p.id === tenantData.property_id);
      
      if (!selectedProperty) {
        toast({ title: "Error", description: "Selected property not found.", variant: "destructive" });
        return;
      }

      const currentTenantCount = selectedProperty.current_tenant_count || 0;
      const isDerivedPrimaryTenant = currentTenantCount === 0;

      const dataToSave = { 
        ...tenantData, 
        created_by_user: currentUser?.email,
        is_primary_tenant: tenantData.is_primary_tenant ?? isDerivedPrimaryTenant
      };

      let savedTenant;
      if (editingTenant) {
        await Tenant.update(editingTenant.id, dataToSave);
        savedTenant = { ...editingTenant, ...dataToSave };
        
        toast({
          title: "Success",
          description: `Tenant "${savedTenant.name}" has been updated.`
        });
        setShowForm(false);
        setEditingTenant(null);
      } else {
        savedTenant = await Tenant.create(dataToSave);
        
        const newTenantCount = currentTenantCount + 1;
        await Property.update(selectedProperty.id, {
          current_tenant_count: newTenantCount,
          status: 'occupied'
        });
        
        setLeasePromptTenant(savedTenant);
        
        toast({ 
          title: "Success", 
          description: `Tenant "${savedTenant.name}" has been added.`
        });
      }

      loadData();
      
    } catch (error) {
      console.error("Error saving tenant:", error);
      toast({
        title: "Error",
        description: "Failed to save tenant. Please check all required fields and try again.",
        variant: "destructive",
      });
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingTenant(null);
  };

  const handleChequePromptConfirm = async (chequeData) => {
    try {
      const { chequesReceived, chequeNumbers, transactions } = chequeData;

      if (chequesReceived && chequeNumbers) {
        for (const transaction of transactions) {
          const chequeNumber = chequeNumbers[transaction.id];
          if (chequeNumber) {
            await Transaction.update(transaction.id, {
              reference_number: chequeNumber,
              status: 'cheque_pending'
            });
          }
        }
      }

      setShowChequePrompt(false);
      setChequePromptData(null);
      loadData();
    } catch (error) {
      console.error("Error updating cheque information:", error);
    }
  };

  const handleEdit = (tenant) => {
    setEditingTenant(tenant);
    setShowForm(true);
  };

  const handleDelete = async (tenantId, isActiveTenant) => {
    const confirmMessage = isActiveTenant
      ? "Are you sure you want to delete this active tenant? This action cannot be undone."
      : "Are you sure you want to permanently delete this past tenant's record? This action cannot be undone.";

    if (window.confirm(confirmMessage)) {
      try {
        const tenantToDelete = tenants.find(t => t.id === tenantId);
        if (!tenantToDelete) return;

        const moveOutRecord = tenantMoveOuts.find(mo => mo.tenant_id === tenantId && mo.created_by_user === currentUser?.email);
        if (moveOutRecord) {
          await TenantMoveOut.delete(moveOutRecord.id);
        }

        const property = properties.find(p => p.id === tenantToDelete.property_id);
        if (property) {
          const newTenantCount = Math.max(0, (property.current_tenant_count || 0) - 1);
          await Property.update(property.id, { 
            current_tenant_count: newTenantCount,
            status: newTenantCount === 0 ? 'vacant' : 'occupied'
          });
        }

        await Tenant.delete(tenantId);
        loadData();
        toast({ title: "Success", description: "Tenant deleted successfully." });
      } catch (error) {
        console.error("Error deleting tenant:", error);
        toast({ title: "Error", description: "Failed to delete tenant.", variant: "destructive" });
      }
    }
  };

  const handleMoveOutSubmit = async (moveOutData) => {
    try {
      const tenant = processingMoveOut;
      if (!tenant) throw new Error("No tenant found for move-out processing.");

      const moveOutDataWithUser = {
        ...moveOutData,
        tenant_id: tenant.id,
        property_id: tenant.property_id,
        created_by_user: currentUser?.email
      };
      await TenantMoveOut.create(moveOutDataWithUser);
      await Tenant.update(tenant.id, { status: 'inactive' });
      
      const property = properties.find(p => p.id === tenant.property_id);
      if (property) {
        const newTenantCount = Math.max(0, (property.current_tenant_count || 0) - 1);
        await Property.update(property.id, { 
          current_tenant_count: newTenantCount,
          status: newTenantCount === 0 ? 'vacant' : 'occupied'
        });
      }

      setProcessingMoveOut(null);
      loadData();
      toast({ title: "Success", description: "Tenant moved out successfully." });
    } catch (error) {
      console.error("Error processing move-out:", error);
      toast({ title: "Error", description: "Failed to process move-out.", variant: "destructive" });
    }
  };

  const handleReactivateSubmit = async (tenantData) => {
    try {
      const updatedTenant = await Tenant.update(reactivatingTenant.id, tenantData);

      const oldProperty = properties.find(p => p.id === reactivatingTenant.property_id);
      if (oldProperty && oldProperty.id !== updatedTenant.property_id) {
        const oldPropNewTenantCount = Math.max(0, (oldProperty.current_tenant_count || 0) - 1);
        await Property.update(oldProperty.id, {
          current_tenant_count: oldPropNewTenantCount,
          status: oldPropNewTenantCount === 0 ? 'vacant' : 'occupied'
        });
      }

      const newProperty = properties.find(p => p.id === updatedTenant.property_id);
      if (newProperty) {
        const newPropNewTenantCount = (newProperty.current_tenant_count || 0) + 1;
        await Property.update(newProperty.id, {
          current_tenant_count: newPropNewTenantCount,
          status: 'occupied'
        });
      }

      setReactivatingTenant(null);
      loadData();
      toast({ title: "Success", description: "Tenant reactivated successfully." });
    } catch (error) {
      console.error("Error reactivating tenant:", error);
      toast({ title: "Error", description: "Failed to reactivate tenant.", variant: "destructive" });
    }
  };

  const handleGenerateTransactions = useCallback(async (tenant, lease) => {
    if (!tenant || !lease || !currentUser) return;
    
    setIsGeneratingTransactions(true);
    toast({ title: "Generating Transactions...", description: `Processing rent transactions for ${tenant.name}.` });

    try {
      const newTransactions = [];
      const leaseStart = new Date(lease.lease_start_date);
      const leaseEnd = new Date(lease.lease_end_date);
      
      const currentDate = new Date(leaseStart);
      currentDate.setDate(1);

      while (currentDate <= leaseEnd) {
        const existingTransactions = await Transaction.filter({
          property_id: tenant.property_id,
          tenant_id: tenant.id,
          source_lease_id: lease.id,
          category: 'rent_expected',
          date: format(currentDate, 'yyyy-MM-dd')
        });

        if (existingTransactions.length === 0) {
          newTransactions.push({
            property_id: tenant.property_id,
            tenant_id: tenant.id,
            source_lease_id: lease.id,
            type: 'income',
            category: 'rent_expected',
            description: `Expected Rent - ${tenant.name} for ${format(currentDate, 'MMMM yyyy')}`,
            amount: lease.rent_amount,
            date: format(currentDate, 'yyyy-MM-dd'),
            currency: lease.currency || 'USD',
            status: 'due',
            created_by_user: currentUser.email,
          });
        }

        currentDate.setMonth(currentDate.getMonth() + 1);
      }

      if (newTransactions.length > 0) {
        await Transaction.bulkCreate(newTransactions);
        toast({
          title: "Transactions Generated",
          description: `${newTransactions.length} rent transaction(s) have been created for ${tenant.name}.`
        });
      } else {
        toast({
          title: "No New Transactions",
          description: `All expected transactions for ${tenant.name} are already up to date for this lease.`
        });
      }

    } catch (error) {
      console.error("Failed to generate transactions:", error);
      toast({ 
        title: "Error", 
        description: "Could not generate transactions. Please try again.", 
        variant: "destructive" 
      });
    }

    setIsGeneratingTransactions(false);
  }, [currentUser]); // Removed toast from dependencies

  const getPropertyName = (propertyId) => {
    const property = properties.find(p => p.id === propertyId);
    return property?.name || 'N/A';
  };

  const activeTenants = tenants.filter(t => t.status === 'active');
  const pastTenants = tenants.filter(t => t.status === 'inactive');

  const applyFilters = (tenantList) => {
    return tenantList.filter(tenant => {
      const matchesSearch =
        tenant.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tenant.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        getPropertyName(tenant.property_id)?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesProperty = filters.property === 'all' || tenant.property_id === filters.property;
      const matchesMoveInMonth = !filters.moveInMonth ||
        (tenant.lease_start && tenant.lease_start.startsWith(filters.moveInMonth));

      return matchesSearch && matchesProperty && matchesMoveInMonth;
    });
  };

  const filteredActiveTenants = applyFilters(activeTenants);
  const filteredPastTenants = applyFilters(pastTenants);

  const renderTenantList = (tenantList, isPast = false) => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      <AnimatePresence>
        {tenantList.map(tenant => {
          const property = properties.find(p => p.id === tenant.property_id);
          const tenantActiveLease = leases.find(l => l.tenant_id === tenant.id && l.status === 'active');
          return (
            <TenantCard
              key={tenant.id}
              tenant={tenant}
              property={property}
              lease={tenantActiveLease}
              onEdit={handleEdit}
              onDelete={(tenantId) => handleDelete(tenantId, !isPast)}
              onProcessMoveOut={setProcessingMoveOut}
              moveOutDetails={isPast ? tenantMoveOuts.find(mo => mo.tenant_id === tenant.id) : null}
              onView={setViewingTenant}
              onViewReport={(tenant, moveOutDetails) => setViewingReport({ tenant, moveOutDetails })}
              onReactivate={() => setReactivatingTenant(tenant)}
              onGenerateTransactions={handleGenerateTransactions}
              isGeneratingTransactions={isGeneratingTransactions}
              currentUser={currentUser}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
              Tenants
            </h1>
            <p className="text-slate-600 font-medium">
              Manage your current and past tenants
            </p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600 shadow-lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Tenant
          </Button>
        </div>

        {!showForm && (
          <Card className="bg-white/80 backdrop-blur-sm border-slate-200">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-grow">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <Input
                    placeholder="Search by name, email, or property..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex-shrink-0 grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
                  <Button
                    onClick={() => setActiveTab('active')}
                    variant={activeTab === 'active' ? 'primary' : 'ghost'}
                    className={`w-full ${activeTab === 'active' ? 'bg-white shadow' : ''}`}
                  >
                    <UserCheck className="w-4 h-4 mr-2" />
                    Active Tenants
                  </Button>
                  <Button
                    onClick={() => setActiveTab('past')}
                    variant={activeTab === 'past' ? 'primary' : 'ghost'}
                    className={`w-full ${activeTab === 'past' ? 'bg-white shadow' : ''}`}
                  >
                    <UserX className="w-4 h-4 mr-2" />
                    Past Tenants
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {!showForm && (
          <TenantFilters
            filters={filters}
            onFiltersChange={setFilters}
            properties={properties}
          />
        )}

        {!showForm && (
          <>
            {isLoading ? (
              <div className="text-center py-12">Loading tenants...</div>
            ) : (
              <div id="tenant-list">
                {activeTab === 'active' ? (
                  filteredActiveTenants.length > 0 ? (
                    renderTenantList(filteredActiveTenants)
                  ) : (
                    <div className="text-center py-12">
                      <Users className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                      <h3 className="text-xl font-semibold text-slate-600">
                        {searchQuery || filters.property !== 'all' || filters.moveInMonth ? 'No active tenants found matching criteria' : 'No active tenants yet'}
                      </h3>
                    </div>
                  )
                ) : (
                  filteredPastTenants.length > 0 ? (
                    renderTenantList(filteredPastTenants, true)
                  ) : (
                    <div className="text-center py-12">
                      <Users className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                      <h3 className="text-xl font-semibold text-slate-600">
                        {searchQuery || filters.property !== 'all' || filters.moveInMonth ? 'No past tenants found matching criteria' : 'No past tenants records'}
                      </h3>
                    </div>
                  )
                )}
              </div>
            )}
          </>
        )}

        <AnimatePresence>
          {showForm && (
            <TenantForm
              tenant={editingTenant}
              properties={properties}
              existingTenants={tenants}
              onPropertySelect={handlePropertySelect}
              onSubmit={handleSubmit}
              onCancel={handleFormClose}
            />
          )}
        </AnimatePresence>

        {showCapacityPrompt && propertyToUpdate && (
          <AlertDialog open onOpenChange={setShowCapacityPrompt}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Property at Full Capacity</AlertDialogTitle>
                <AlertDialogDescription>
                  "{propertyToUpdate?.name}" is already at its maximum capacity of {propertyToUpdate?.max_tenants || 1} tenant(s). 
                  Do you want to increase the capacity for this property?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => { setShowCapacityPrompt(false); setPropertyToUpdate(null); }}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleIncreaseCapacity}>Increase Capacity</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}

        {processingMoveOut && (
          <MoveOutForm
            tenant={processingMoveOut}
            property={properties.find(p => p.id === processingMoveOut.property_id)}
            onSubmit={handleMoveOutSubmit}
            onCancel={() => setProcessingMoveOut(null)}
          />
        )}

        {viewingTenant && (
            (viewingTenant.status === 'inactive' && tenantMoveOuts.find(mo => mo.tenant_id === viewingTenant.id)) ? (
                <TenantMoveOutDetailsModal
                    tenant={viewingTenant}
                    moveOutDetails={tenantMoveOuts.find(mo => mo.tenant_id === viewingTenant.id)}
                    onClose={() => setViewingTenant(null)}
                    onReactivate={() => {
                        setReactivatingTenant(viewingTenant);
                        setViewingTenant(null);
                    }}
                />
            ) : (
                <TenantViewModal
                    tenant={viewingTenant}
                    propertyName={getPropertyName(viewingTenant.property_id)}
                    onClose={() => setViewingTenant(null)}
                />
            )
        )}

        {reactivatingTenant && (
            <TenantReactivationModal
                tenant={reactivatingTenant}
                properties={properties.filter(p => p.status === 'vacant' || (reactivatingTenant && p.id === reactivatingTenant.property_id))}
                onConfirm={handleReactivateSubmit}
                onCancel={() => setReactivatingTenant(null)}
            />
        )}
        
        {viewingReport && (
          <MoveOutReportModal
            tenant={{...viewingReport.tenant, propertyName: getPropertyName(viewingReport.tenant.property_id)}}
            moveOutDetails={viewingReport.moveOutDetails}
            onClose={() => setViewingReport(null)}
          />
        )}

        {showChequePrompt && chequePromptData && (
          <ChequePromptModal
            tenant={chequePromptData.tenant}
            transactions={chequePromptData.transactions}
            onConfirm={handleChequePromptConfirm}
            onCancel={() => {
              setShowChequePrompt(false);
              setChequePromptData(null);
            }}
          />
        )}

        {leasePromptTenant && (
          <LeaseCreationPrompt
            tenantName={leasePromptTenant.name}
            onCreateNow={() => {
              window.location.href = createPageUrl(`LeaseManagement?tenantId=${leasePromptTenant.id}`);
              setLeasePromptTenant(null);
            }}
            onLater={() => {
              setLeasePromptTenant(null);
            }}
          />
        )}

      </div>
    </div>
  );
}
