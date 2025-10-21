
import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Plus, Users, Briefcase } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from '@/components/ui/skeleton';

// Rental Manager Imports
import { PropertyManager } from '@/api/entities';
import { ManagementCompany } from '@/api/entities';
import { Property } from '@/api/entities';
import { Transaction } from '@/api/entities';
import { ManagementFee } from '@/api/entities';
import PropertyManagerForm from '../components/property-managers/PropertyManagerForm';
import ManagementCompanyForm from '../components/management-companies/ManagementCompanyForm';
import PropertyManagerCard from '../components/property-managers/PropertyManagerCard';
import ManagementCompanyCard from '../components/management-companies/ManagementCompanyCard';
import PropertyManagerViewModal from '../components/property-managers/PropertyManagerViewModal';
import { default as RentalPropertyAssignmentModal } from '../components/property-managers/PropertyAssignmentModal'; // Aliased

// Sales Manager Imports
import { SalesManager } from '@/api/entities';
import { SalesCompany } from '@/api/entities';
import { SalesAssignment } from '@/api/entities';
import { SaleProperty } from '@/api/entities';
import SalesManagerForm from '../components/sales-managers/SalesManagerForm';
import SalesCompanyForm from '../components/sales-managers/SalesCompanyForm';
import SalesManagerCard from '../components/sales-managers/SalesManagerCard';
import SalesCompanyCard from '../components/sales-managers/SalesCompanyCard';
import { default as GlobalSalesAssignmentModal } from '../components/sales-managers/GlobalSalesAssignmentModal'; // Aliased
import SalesManagerPropertyAssignmentModal from '../components/sales-managers/SalesManagerPropertyAssignmentModal'; // New Import
import SalesManagerViewModal from '../components/sales-managers/SalesManagerViewModal';

export default function ManagersPage() {
  const [mainTab, setMainTab] = useState('rental'); // rental vs sales
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  
  // State for Rental Managers
  const [rentalManagers, setRentalManagers] = useState([]);
  const [rentalCompanies, setRentalCompanies] = useState([]);
  const [rentalProperties, setRentalProperties] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [managementFees, setManagementFees] = useState([]);
  const [rentalSubTab, setRentalSubTab] = useState('individual');
  const [viewingRentalManager, setViewingRentalManager] = useState(null);
  const [assigningRentalManager, setAssigningRentalManager] = useState(null);
  const [assigningSalesManager, setAssigningSalesManager] = useState(null); // New State

  // State for Sales Managers
  const [salesManagers, setSalesManagers] = useState([]);
  const [salesCompanies, setSalesCompanies] = useState([]);
  const [salesProperties, setSalesProperties] = useState([]);
  const [salesAssignments, setSalesAssignments] = useState([]);
  const [salesSubTab, setSalesSubTab] = useState('managers');
  const [viewingSalesManager, setViewingSalesManager] = useState(null);
  const [showSalesAssignmentModal, setShowSalesAssignmentModal] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [
        rentalManagersData, rentalCompaniesData, rentalPropertiesData, transactionsData, managementFeesData,
        salesManagersData, salesCompaniesData, salesPropertiesData, salesAssignmentsData
      ] = await Promise.all([
        PropertyManager.list('-created_date'),
        ManagementCompany.list('-created_date'),
        Property.list(),
        Transaction.list(),
        ManagementFee.list(),
        SalesManager.list('-created_date'),
        SalesCompany.list('-created_date'),
        SaleProperty.list(),
        SalesAssignment.list()
      ]);
      setRentalManagers(rentalManagersData || []);
      setRentalCompanies(rentalCompaniesData || []);
      setRentalProperties(rentalPropertiesData || []);
      setTransactions(transactionsData || []);
      setManagementFees(managementFeesData || []);
      setSalesManagers(salesManagersData || []);
      setSalesCompanies(salesCompaniesData || []);
      setSalesProperties(salesPropertiesData || []);
      setSalesAssignments(salesAssignmentsData || []);
    } catch (error) {
      console.error("Error loading data:", error);
      toast({ title: "Error", description: "Failed to load manager data.", variant: "destructive" });
    }
    setIsLoading(false);
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (data) => {
    const isEditing = !!editingItem;
    const isRental = mainTab === 'rental';
    const isIndividual = isRental ? rentalSubTab === 'individual' : salesSubTab === 'managers';

    try {
      if (isRental) {
        if (isIndividual) {
          isEditing ? await PropertyManager.update(editingItem.id, data) : await PropertyManager.create(data);
        } else {
          isEditing ? await ManagementCompany.update(editingItem.id, data) : await ManagementCompany.create(data);
        }
      } else { // Sales
        if (isIndividual) {
          isEditing ? await SalesManager.update(editingItem.id, data) : await SalesManager.create(data);
        } else {
          isEditing ? await SalesCompany.update(editingItem.id, data) : await SalesCompany.create(data);
        }
      }
      toast({ title: `Successfully ${isEditing ? 'updated' : 'created'} item.` });
      setShowForm(false);
      setEditingItem(null);
      loadData();
    } catch (error) {
      console.error("Error saving item:", error);
      toast({ title: "Error", description: "Could not save the item.", variant: "destructive" });
    }
  };
  
  const handleDelete = async (item) => {
    const isRental = mainTab === 'rental';
    const isIndividual = isRental ? rentalSubTab === 'individual' : salesSubTab === 'managers';

    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        if (isRental) {
          isIndividual ? await PropertyManager.delete(item.id) : await ManagementCompany.delete(item.id);
        } else { // Sales
          isIndividual ? await SalesManager.delete(item.id) : await SalesCompany.delete(item.id);
        }
        toast({ title: "Item deleted." });
        loadData();
      } catch (error) {
        console.error("Error deleting item:", error);
        toast({ title: "Error", description: "Could not delete the item.", variant: "destructive" });
      }
    }
  };

  const handleRentalAssignmentSave = async (assignments) => {
    try {
      const updatePromises = [];
      Object.keys(assignments).forEach(propertyId => {
        const originalProperty = rentalProperties.find(p => p.id === propertyId);
        const newAssignment = assignments[propertyId];

        // Check if there are actual changes before pushing an update
        if (originalProperty && (
            originalProperty.management_type !== newAssignment.management_type ||
            originalProperty.manager_id !== newAssignment.manager_id ||
            originalProperty.management_company_id !== newAssignment.management_company_id
        )) {
          updatePromises.push(Property.update(propertyId, {
            management_type: newAssignment.management_type,
            manager_id: newAssignment.manager_id || null, // Ensure null if not assigned
            management_company_id: newAssignment.management_company_id || null, // Ensure null if not assigned
          }));
        }
      });
      
      if (updatePromises.length > 0) {
        await Promise.all(updatePromises);
        toast({ title: "Property assignments updated successfully!" });
        loadData();
      } else {
        toast({ title: "No changes were made." });
      }
      setAssigningRentalManager(null);
    } catch (error) {
      console.error("Failed to save assignments:", error);
      toast({ title: "Error", description: "Could not save assignments.", variant: "destructive" });
    }
  };

  const handleSalesAssignmentSave = async (selectedPropertyIds) => {
    if (!assigningSalesManager) return;
    
    try {
        const currentAssignments = salesAssignments.filter(a => a.sales_manager_id === assigningSalesManager.id);
        const currentPropertyIds = new Set(currentAssignments.map(a => a.sale_property_id));
        const selectedPropertyIdsSet = new Set(selectedPropertyIds);

        const assignmentsToCreate = selectedPropertyIds.filter(id => !currentPropertyIds.has(id));
        const assignmentsToDelete = currentAssignments.filter(a => !selectedPropertyIdsSet.has(a.sale_property_id));

        const createPromises = assignmentsToCreate.map(propId => 
            SalesAssignment.create({ sale_property_id: propId, sales_manager_id: assigningSalesManager.id })
        );
        const deletePromises = assignmentsToDelete.map(assignment => SalesAssignment.delete(assignment.id));

        await Promise.all([...createPromises, ...deletePromises]);

        toast({ title: "Sales assignments updated successfully!" });
        loadData(); // Refresh all data
        setAssigningSalesManager(null);
    } catch (error) {
        console.error("Error saving sales assignments:", error);
        toast({ title: "Error", description: "Could not save sales assignments.", variant: "destructive" });
    }
  };

  const handleAddNew = () => {
    setEditingItem(null);
    setShowForm(true);
  };
  
  const handleEdit = (item) => {
    setEditingItem(item);
    setShowForm(true);
  };
  
  const renderForm = () => {
    const isRental = mainTab === 'rental';
    const isIndividual = isRental ? rentalSubTab === 'individual' : salesSubTab === 'managers';
    
    let FormComponent;
    if (isRental) {
      FormComponent = isIndividual ? PropertyManagerForm : ManagementCompanyForm;
    } else {
      FormComponent = isIndividual ? SalesManagerForm : SalesCompanyForm;
    }
    
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <FormComponent
          manager={editingItem}
          company={editingItem}
          onSubmit={handleSave}
          onCancel={() => { setShowForm(false); setEditingItem(null); }}
        />
      </motion.div>
    );
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-64 w-full" />)}
        </div>
      );
    }

    if (mainTab === 'rental') {
      if (rentalSubTab === 'individual') {
        const managers = rentalManagers.filter(m => !m.company_id);
        return managers.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {managers.map(manager => (
              <PropertyManagerCard
                key={manager.id}
                manager={manager}
                onEdit={() => { setEditingItem(manager); setShowForm(true); }}
                onDelete={handleDelete}
                onView={setViewingRentalManager}
                onAssignProperties={() => setAssigningRentalManager(manager)}
              />
            ))}
          </div>
        ) : <p className="text-center py-12 text-slate-500">No individual rental managers found.</p>;
      } else { // rental companies
        return rentalCompanies.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rentalCompanies.map(company => (
              <ManagementCompanyCard
                key={company.id}
                company={company}
                onEdit={() => { setEditingItem(company); setShowForm(true); }}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : <p className="text-center py-12 text-slate-500">No rental management companies found.</p>;
      }
    } else { // sales
      if (salesSubTab === 'managers') {
        const managers = salesManagers.filter(m => !m.company_id);
        return managers.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {managers.map(manager => (
              <SalesManagerCard
                key={manager.id}
                manager={manager}
                assignments={salesAssignments.filter(a => a.sales_manager_id === manager.id)}
                properties={salesProperties}
                onEdit={() => { setEditingItem(manager); setShowForm(true); }}
                onDelete={handleDelete}
                onView={setViewingSalesManager}
                onAssignProperties={() => setAssigningSalesManager(manager)}
              />
            ))}
          </div>
        ) : <p className="text-center py-12 text-slate-500">No sales managers found.</p>;
      } else { // sales companies
        return salesCompanies.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {salesCompanies.map(company => (
              <SalesCompanyCard
                key={company.id}
                company={company}
                onEdit={() => { setEditingItem(company); setShowForm(true); }}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : <p className="text-center py-12 text-slate-500">No sales companies found.</p>;
      }
    }
  };

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
              <Users className="w-8 h-8 text-slate-500" />
              Managers
            </h1>
            <p className="text-slate-500 mt-2">Manage both your rental and sales managers and companies.</p>
          </div>
          <div className="flex gap-4">
            {mainTab === 'sales' && !showForm && (
              <Button variant="outline" onClick={() => setShowSalesAssignmentModal(true)}>
                <Briefcase className="w-4 h-4 mr-2" />
                Assign Properties
              </Button>
            )}
            <Button onClick={handleAddNew}>
              <Plus className="w-4 h-4 mr-2" />
              Add New
            </Button>
          </div>
        </div>

        {showForm ? (
          <AnimatePresence>
            {renderForm()}
          </AnimatePresence>
        ) : (
          <Tabs value={mainTab} onValueChange={setMainTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:w-96">
              <TabsTrigger value="rental">Rental Managers</TabsTrigger>
              <TabsTrigger value="sales">Sales Managers</TabsTrigger>
            </TabsList>
            <TabsContent value="rental" className="mt-6">
              <Tabs value={rentalSubTab} onValueChange={setRentalSubTab}>
                <TabsList>
                  <TabsTrigger value="individual">Individual Managers</TabsTrigger>
                  <TabsTrigger value="companies">Management Companies</TabsTrigger>
                </TabsList>
                <TabsContent value="individual" className="mt-6">{renderContent()}</TabsContent>
                <TabsContent value="companies" className="mt-6">{renderContent()}</TabsContent>
              </Tabs>
            </TabsContent>
            <TabsContent value="sales" className="mt-6">
              <Tabs value={salesSubTab} onValueChange={setSalesSubTab}>
                <TabsList>
                  <TabsTrigger value="managers">Sales Managers</TabsTrigger>
                  <TabsTrigger value="companies">Sales Companies</TabsTrigger>
                </TabsList>
                <TabsContent value="managers" className="mt-6">{renderContent()}</TabsContent>
                <TabsContent value="companies" className="mt-6">{renderContent()}</TabsContent>
              </Tabs>
            </TabsContent>
          </Tabs>
        )}

        {/* Modals */}
        {viewingRentalManager && (
          <PropertyManagerViewModal
            isOpen={!!viewingRentalManager}
            manager={viewingRentalManager}
            managementCompany={rentalCompanies.find(c => c.id === viewingRentalManager.company_id)}
            managedProperties={rentalProperties.filter(p => p.manager_id === viewingRentalManager.id)}
            transactions={transactions}
            managementFees={managementFees.filter(f => f.manager_id === viewingRentalManager.id)}
            onClose={() => setViewingRentalManager(null)}
          />
        )}
        {viewingSalesManager && (
          <SalesManagerViewModal
            manager={viewingSalesManager}
            onClose={() => setViewingSalesManager(null)}
          />
        )}
        {showSalesAssignmentModal && (
          <GlobalSalesAssignmentModal
            isOpen={showSalesAssignmentModal}
            allManagers={salesManagers}
            allProperties={salesProperties}
            allAssignments={salesAssignments}
            onClose={() => setShowSalesAssignmentModal(false)}
            onAssignmentsUpdated={loadData}
          />
        )}
        {assigningRentalManager && (
          <RentalPropertyAssignmentModal
            isOpen={!!assigningRentalManager}
            onClose={() => setAssigningRentalManager(null)}
            onSave={handleRentalAssignmentSave}
            properties={rentalProperties}
            managers={rentalManagers}
            managementCompanies={rentalCompanies}
          />
        )}
        {assigningSalesManager && (
          <SalesManagerPropertyAssignmentModal
            isOpen={!!assigningSalesManager}
            onClose={() => setAssigningSalesManager(null)}
            onSave={handleSalesAssignmentSave}
            manager={assigningSalesManager}
            allSalesProperties={salesProperties}
            allSalesAssignments={salesAssignments}
          />
        )}
      </div>
    </div>
  );
}
