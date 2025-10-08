
import React, { useState, useEffect, useCallback } from "react";
import { SalesManager } from "@/api/entities";
import { SalesCompany } from "@/api/entities";
import { SaleProperty } from "@/api/entities";
import { SalesAssignment } from "@/api/entities";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useToast } from "@/components/ui/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SalesManagerCard from "../components/sales-managers/SalesManagerCard";
import SalesManagerForm from "../components/sales-managers/SalesManagerForm";
import SalesCompanyCard from "../components/sales-managers/SalesCompanyCard";
import SalesCompanyForm from "../components/sales-managers/SalesCompanyForm";
import SalesPropertyAssignmentModal from "../components/sales-managers/SalesPropertyAssignmentModal";
import GlobalSalesAssignmentModal from "../components/sales-managers/GlobalSalesAssignmentModal";
import SalesManagerViewModal from "../components/sales-managers/SalesManagerViewModal"; // NEW: Import SalesManagerViewModal

export default function SalesManagers() {
  const [salesManagers, setSalesManagers] = useState([]);
  const [salesCompanies, setSalesCompanies] = useState([]);
  const [saleProperties, setSaleProperties] = useState([]);
  const [salesAssignments, setSalesAssignments] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showManagerForm, setShowManagerForm] = useState(false);
  const [editingManager, setEditingManager] = useState(null);
  const [showCompanyForm, setShowCompanyForm] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [assigningManager, setAssigningManager] = useState(null);
  const [showGlobalAssignmentModal, setShowGlobalAssignmentModal] = useState(false);
  const [viewingManager, setViewingManager] = useState(null); // NEW: Add this state
  const { toast } = useToast();

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const [managersData, companiesData, propertiesData, assignmentsData] = await Promise.all([
        SalesManager.list("-created_date"),
        SalesCompany.list("-created_date"),
        SaleProperty.list("-created_date"),
        SalesAssignment.list("-created_date"),
      ]);

      setSalesManagers(managersData || []);
      setSalesCompanies(companiesData || []);
      setSaleProperties(propertiesData || []);
      setSalesAssignments(assignmentsData || []);
    } catch (error) {
      console.error("Error loading sales management data:", error);
      toast({
        title: "Error",
        description: "Failed to load sales management data. Please try again.",
        variant: "destructive",
      });
    }
    setIsLoading(false);
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Manager Handlers
  const handleManagerSubmit = async (managerData) => {
    try {
      const data = { ...managerData, created_by_user: currentUser.email };
      if (editingManager) {
        await SalesManager.update(editingManager.id, data);
        toast({ title: "Success", description: "Sales manager updated." });
      } else {
        await SalesManager.create(data);
        toast({ title: "Success", description: "Sales manager added." });
      }
      setShowManagerForm(false);
      setEditingManager(null);
      loadData();
    } catch (error) {
      console.error("Error saving sales manager:", error);
      toast({ title: "Error", description: `Failed to save manager: ${error.message}`, variant: "destructive" });
    }
  };

  const handleManagerDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete sales manager "${name}"?`)) {
      try {
        await SalesManager.delete(id);
        toast({ title: "Success", description: "Sales manager deleted." });
        loadData();
      } catch (error) {
        console.error("Error deleting sales manager:", error);
        toast({ title: "Error", description: `Failed to delete manager: ${error.message}`, variant: "destructive" });
      }
    }
  };

  const handleViewManager = (manager) => { // NEW: Handler for viewing manager details
    setViewingManager(manager);
  };

  // Company Handlers
  const handleCompanySubmit = async (companyData) => {
    try {
      const data = { ...companyData, created_by_user: currentUser.email };
      if (editingCompany) {
        await SalesCompany.update(editingCompany.id, data);
        toast({ title: "Success", description: "Sales company updated." });
      } else {
        await SalesCompany.create(data);
        toast({ title: "Success", description: "Sales company added." });
      }
      setShowCompanyForm(false);
      setEditingCompany(null);
      loadData();
    } catch (error) {
      console.error("Error saving sales company:", error);
      toast({ title: "Error", description: `Failed to save company: ${error.message}`, variant: "destructive" });
    }
  };

  const handleCompanyDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete sales company "${name}"?`)) {
      try {
        await SalesCompany.delete(id);
        toast({ title: "Success", description: "Sales company deleted." });
        loadData();
      } catch (error) {
        console.error("Error deleting sales company:", error);
        toast({ title: "Error", description: `Failed to delete company: ${error.message}`, variant: "destructive" });
      }
    }
  };

  // Assignment Handlers
  const handleAssignmentsUpdated = () => {
    loadData();
  };

  const handleUnassignFromProperty = async (managerId, propertyId) => {
    try {
      const assignment = salesAssignments.find(a => 
        a.sales_manager_id === managerId && a.sale_property_id === propertyId
      );

      if (assignment) {
        await SalesAssignment.delete(assignment.id);
        toast({
          title: "Unassigned Successfully",
          description: "Manager has been removed from the property.",
        });
        loadData();
      }
    } catch (error) {
      console.error("Error unassigning manager:", error);
      toast({
        title: "Error",
        description: "Failed to unassign manager from property.",
        variant: "destructive",
      });
    }
  };

  // Helper to get assigned properties for a manager
  const getAssignedProperties = useCallback((managerId) => {
    const assignedPropertyIds = salesAssignments
      .filter(assignment => assignment.sales_manager_id === managerId)
      .map(assignment => assignment.sale_property_id);
    return saleProperties.filter(property => assignedPropertyIds.includes(property.id));
  }, [salesAssignments, saleProperties]);

  const isInFormMode = showManagerForm || showCompanyForm;

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        <AnimatePresence>
          {!isInFormMode && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
            >
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
                  Sales Managers
                </h1>
                <p className="text-slate-600 font-medium">
                  Manage your individual sales managers and affiliated companies.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {showManagerForm ? (
            <motion.div key="manager-form" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <SalesManagerForm
                manager={editingManager}
                companies={salesCompanies}
                onSubmit={handleManagerSubmit}
                onCancel={() => { setShowManagerForm(false); setEditingManager(null); }}
              />
            </motion.div>
          ) : showCompanyForm ? (
            <motion.div key="company-form" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <SalesCompanyForm
                company={editingCompany}
                onSubmit={handleCompanySubmit}
                onCancel={() => { setShowCompanyForm(false); setEditingCompany(null); }}
              />
            </motion.div>
          ) : (
            <motion.div key="tabs" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
              <Tabs defaultValue="managers" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="managers">Individual Managers ({salesManagers.length})</TabsTrigger>
                  <TabsTrigger value="companies">Sales Companies ({salesCompanies.length})</TabsTrigger>
                </TabsList>

                {/* Individual Managers Tab */}
                <TabsContent value="managers" className="space-y-6">
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowGlobalAssignmentModal(true)}>
                      Manage Assignments
                    </Button>
                    <Button onClick={() => setShowManagerForm(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Sales Manager
                    </Button>
                  </div>
                  {isLoading ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-64 w-full" />)}
                    </div>
                  ) : salesManagers.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      {salesManagers.map(manager => (
                        <SalesManagerCard
                          key={manager.id}
                          manager={manager}
                          salesCompanies={salesCompanies}
                          assignedProperties={getAssignedProperties(manager.id)}
                          onEdit={() => { setEditingManager(manager); setShowManagerForm(true); }}
                          onDelete={() => handleManagerDelete(manager.id, manager.name)}
                          onViewDetails={handleViewManager} // NEW: Pass the handler
                          onAssign={() => setAssigningManager(manager)}
                          onUnassignFromProperty={handleUnassignFromProperty}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-center py-12 text-slate-500">No sales managers added yet.</p>
                  )}
                </TabsContent>

                {/* Sales Companies Tab */}
                <TabsContent value="companies" className="space-y-6">
                  <div className="flex justify-end">
                    <Button onClick={() => setShowCompanyForm(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Sales Company
                    </Button>
                  </div>
                  {isLoading ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}
                    </div>
                  ) : salesCompanies.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      {salesCompanies.map(company => (
                        <SalesCompanyCard
                          key={company.id}
                          company={company}
                          managers={salesManagers.filter(m => m.company_id === company.id)}
                          onEdit={() => { setEditingCompany(company); setShowCompanyForm(true); }}
                          onDelete={() => handleCompanyDelete(company.id, company.company_name)}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-center py-12 text-slate-500">No sales companies added yet.</p>
                  )}
                </TabsContent>
              </Tabs>
            </motion.div>
          )}
        </AnimatePresence>

        {assigningManager && (
          <SalesPropertyAssignmentModal
            manager={assigningManager}
            allProperties={saleProperties}
            existingAssignments={salesAssignments.filter(a => a.sales_manager_id === assigningManager.id)}
            onClose={() => setAssigningManager(null)}
            onAssignmentsUpdated={handleAssignmentsUpdated}
          />
        )}

        {showGlobalAssignmentModal && (
          <GlobalSalesAssignmentModal
            isOpen={showGlobalAssignmentModal}
            onClose={() => setShowGlobalAssignmentModal(false)}
            onAssignmentsUpdated={handleAssignmentsUpdated}
            allProperties={saleProperties}
            allManagers={salesManagers}
            allAssignments={salesAssignments}
          />
        )}

        {viewingManager && ( // NEW: Render SalesManagerViewModal when viewingManager is set
          <SalesManagerViewModal
            manager={viewingManager}
            salesCompanies={salesCompanies}
            assignedProperties={getAssignedProperties(viewingManager.id)}
            onClose={() => setViewingManager(null)}
            onEdit={(manager) => {
              setViewingManager(null); // Close the view modal
              setEditingManager(manager); // Set the manager for editing
              setShowManagerForm(true); // Open the manager form in edit mode
            }}
          />
        )}
      </div>
    </div>
  );
}
