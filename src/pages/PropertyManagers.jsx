
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { PropertyManager } from "@/api/entities";
import { ManagementCompany } from "@/api/entities";
import { User } from "@/api/entities";
import { Property } from "@/api/entities";
import { Transaction } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Plus,
  Search,
  Building2,
  Users,
  Filter,
  Eye,
  Edit,
  Trash2,
  User as UserIcon,
  Mail,
  Phone,
  Building,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import PropertyManagerForm from "../components/property-managers/PropertyManagerForm";
import PropertyManagerViewModal from "../components/property-managers/PropertyManagerViewModal";
import PropertyAssignmentModal from "../components/property-managers/PropertyAssignmentModal";
import ManagementCompanyForm from "../components/management-companies/ManagementCompanyForm";
import ManagementCompanyCard from "../components/management-companies/ManagementCompanyCard";

// Helper functions
const formatCurrency = (amount, currency = "USD") => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

const createPageUrl = (pageName) => {
  if (pageName === "ManagementCompanies") {
    return "/management-companies";
  }
  return "#";
};

export default function PropertyManagers() {
  const [managers, setManagers] = useState([]);
  const [managementCompanies, setManagementCompanies] = useState([]);
  const [properties, setProperties] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [showAddManager, setShowAddManager] = useState(false);
  const [showAddCompany, setShowAddCompany] = useState(false);
  const [editingManager, setEditingManager] = useState(null);
  const [editingCompany, setEditingCompany] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("managers");

  const [viewingManager, setViewingManager] = useState(null);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [filterType, setFilterType] = useState("all");
  const [selectedCompanyFilter, setSelectedCompanyFilter] = useState("all");

  const managementFees = [];

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const userEmail = user.email;

      const [managersData, companiesData, propertiesData, transactionsData] =
        await Promise.all([
          PropertyManager.filter({ created_by_user: userEmail }, "-created_date"),
          ManagementCompany.filter({ created_by_user: userEmail }, "-created_date"),
          Property.filter({ created_by_user: userEmail }, "-created_date"),
          Transaction.filter({ created_by_user: userEmail }, "-created_date"),
        ]);

      setManagers(managersData || []);
      setManagementCompanies(companiesData || []);
      setProperties(propertiesData || []);
      setTransactions(transactionsData || []);
    } catch (error) {
      console.error("Error loading data:", error);
      setManagers([]);
      setManagementCompanies([]);
      setProperties([]);
      setTransactions([]);
      toast({
        title: "Error",
        description: "Failed to load data. Please try again.",
        variant: "destructive",
      });
    }
    setIsLoading(false);
  }, []); // Empty dependency array since it only depends on API calls

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmitManager = async (managerData) => {
    try {
      const dataWithUser = { ...managerData, created_by_user: currentUser?.email };

      if (editingManager) {
        await PropertyManager.update(editingManager.id, dataWithUser);
        toast({
          title: "Success",
          description: "Property manager updated successfully.",
        });
      } else {
        await PropertyManager.create(dataWithUser);
        toast({
          title: "Success",
          description: "Property manager created successfully.",
        });
      }
      setShowAddManager(false);
      setEditingManager(null);
      loadData();
    } catch (error) {
      console.error("Error saving property manager:", error);
      toast({
        title: "Error",
        description: `Failed to save property manager: ${error.message}`,
        variant: "destructive",
      });
    }
  };

  const handleSubmitCompany = async (companyData) => {
    try {
      const dataWithUser = { ...companyData, created_by_user: currentUser?.email };

      if (editingCompany) {
        await ManagementCompany.update(editingCompany.id, dataWithUser);
        toast({
          title: "Success",
          description: "Management company updated successfully.",
        });
      } else {
        await ManagementCompany.create(dataWithUser);
        toast({
          title: "Success",
          description: "Management company created successfully.",
        });
      }
      setShowAddCompany(false);
      setEditingCompany(null);
      loadData();
    } catch (error) {
      console.error("Error saving management company:", error);
      toast({
        title: "Error",
        description: `Failed to save management company: ${error.message}`,
        variant: "destructive",
      });
    }
  };

  const handleEditManager = (manager) => {
    setEditingManager(manager);
    setShowAddManager(true);
  };

  const handleEditCompany = (company) => {
    setEditingCompany(company);
    setShowAddCompany(true);
  };

  const handleDeleteManager = async (managerId, managerName) => {
    if (
      window.confirm(
        `Are you sure you want to delete property manager "${managerName}"?`
      )
    ) {
      try {
        await PropertyManager.delete(managerId);
        toast({
          title: "Success",
          description: "Property manager deleted successfully.",
        });
        loadData();
      } catch (error) {
        console.error("Error deleting property manager:", error);
        toast({
          title: "Error",
          description: `Failed to delete property manager: ${error.message}`,
          variant: "destructive",
        });
      }
    }
  };

  const handleDeleteCompany = async (companyId, companyName) => {
    if (
      window.confirm(
        `Are you sure you want to delete management company "${companyName}"?`
      )
    ) {
      try {
        await ManagementCompany.delete(companyId);
        toast({
          title: "Success",
          description: "Management company deleted successfully.",
        });
        loadData();
      } catch (error) {
        console.error("Error deleting management company:", error);
        toast({
          title: "Error",
          description: `Failed to delete management company: ${error.message}`,
          variant: "destructive",
        });
      }
    }
  };

  const handleViewManager = useCallback((manager) => {
    setViewingManager(manager);
  }, []);

  const handleSaveAssignments = useCallback(async (assignments, changes) => {
    try {
        for (const [propertyId, assignment] of Object.entries(assignments)) {
            await Property.update(propertyId, {
                management_type: assignment.management_type || null,
                manager_id: assignment.manager_id || null,
                management_company_id: assignment.management_company_id || null
            });
        }

        toast({
            title: "Success",
            description: `Updated assignments for ${changes.length} properties.`
        });
        setShowAssignmentModal(false);
        loadData();
    } catch (error) {
        console.error('Error updating assignments:', error);
        toast({
            title: "Error",
            description: `Failed to update property assignments: ${error.message}`,
            variant: "destructive"
        });
    }
}, [loadData]);

  const getManagerCompany = useCallback(
    (manager) => {
      return managementCompanies.find((c) => c.id === manager.company_id);
    },
    [managementCompanies]
  );

  const getManagedProperties = useCallback(
    (managerId) => {
      return properties.filter((p) => p.manager_id === managerId);
    },
    [properties]
  );

  const getManagerEarnings = useCallback(
    (managerId) => {
      const managerProperties = properties.filter((p) => p.manager_id === managerId);
      const managerPropertyIds = managerProperties.map((p) => p.id);

      return transactions
        .filter(
          (t) =>
            t.type === "income" &&
            t.category === "management_income" &&
            t.status === "completed" &&
            managerPropertyIds.includes(t.property_id)
        )
        .reduce((sum, t) => sum + (t.amount || 0), 0);
    },
    [properties, transactions]
  );

  const getCompanyManagers = useCallback(
    (companyId) => {
      return managers.filter((m) => m.company_id === companyId);
    },
    [managers]
  );

  const getCompanyProperties = useCallback(
    (companyId) => {
      return properties.filter((p) => p.management_company_id === companyId);
    },
    [properties]
  );

  const getCompanyEarnings = useCallback(
    (companyId) => {
      const companyProperties = properties.filter((p) => p.management_company_id === companyId);
      const companyPropertyIds = companyProperties.map((p) => p.id);

      return transactions
        .filter(
          (t) =>
            t.type === "income" &&
            t.category === "management_income" &&
            t.status === "completed" &&
            companyPropertyIds.includes(t.property_id)
        )
        .reduce((sum, t) => sum + (t.amount || 0), 0);
    },
    [properties, transactions]
  );

  const filteredAndSearchedManagers = useMemo(() => {
    let filtered = managers;

    if (searchQuery) {
      const lowerCaseSearch = searchQuery.toLowerCase();
      filtered = filtered.filter(manager =>
        manager.name.toLowerCase().includes(lowerCaseSearch) ||
        manager.email?.toLowerCase().includes(lowerCaseSearch) ||
        manager.phone?.toLowerCase().includes(lowerCaseSearch) ||
        getManagerCompany(manager)?.company_name.toLowerCase().includes(lowerCaseSearch) ||
        manager.position?.toLowerCase().includes(lowerCaseSearch)
      );
    }

    if (filterType === "independent") {
      filtered = filtered.filter((m) => !m.company_id);
    } else if (filterType === "company") {
      filtered = filtered.filter((m) => m.company_id);
      if (selectedCompanyFilter !== "all") {
        filtered = filtered.filter((m) => m.company_id === selectedCompanyFilter);
      }
    }

    return filtered;
  }, [managers, searchQuery, filterType, selectedCompanyFilter, getManagerCompany]);

  const filteredAndSearchedCompanies = useMemo(() => {
    let filtered = managementCompanies;

    if (searchQuery) {
      const lowerCaseSearch = searchQuery.toLowerCase();
      filtered = filtered.filter(company =>
        company.company_name.toLowerCase().includes(lowerCaseSearch) ||
        company.contact_email?.toLowerCase().includes(lowerCaseSearch) ||
        company.contact_phone?.toLowerCase().includes(lowerCaseSearch) ||
        company.address?.toLowerCase().includes(lowerCaseSearch)
      );
    }

    return filtered;
  }, [managementCompanies, searchQuery]);

  // Check if we're in edit mode
  const isInEditMode = showAddManager || showAddCompany;

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <AnimatePresence>
          {!isInEditMode && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
            >
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
                  Property Management
                </h1>
                <p className="text-slate-600 font-medium">
                  Manage your property management team, companies, and assignments
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search */}
        <AnimatePresence>
          {!isInEditMode && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, height: 0 }}
              className="relative max-w-md"
            >
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Search companies or managers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white border-slate-200"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tabs */}
        <AnimatePresence>
          {!isInEditMode && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="managers" className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Property Managers ({managers.length})
                  </TabsTrigger>
                  <TabsTrigger value="companies" className="flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    Management Companies ({managementCompanies.length})
                  </TabsTrigger>
                </TabsList>

                {/* Property Managers Tab */}
                <TabsContent value="managers" className="space-y-6">
                  <div className="flex flex-wrap gap-3">
                    <Button
                      variant="outline"
                      onClick={() => setShowAssignmentModal(true)}
                      className="bg-white"
                    >
                      <Building className="w-4 h-4 mr-2" />
                      Manage Assignments
                    </Button>
                    <Button onClick={() => setShowAddManager(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Manager
                    </Button>
                  </div>

                  {/* Filters */}
                  <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                    <CardContent className="p-6">
                      <div className="flex flex-wrap gap-4 items-center">
                        <div className="flex items-center gap-2">
                          <Filter className="w-4 h-4 text-slate-500" />
                          <Select value={filterType} onValueChange={setFilterType}>
                            <SelectTrigger className="w-48">
                              <SelectValue placeholder="Filter by type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Managers</SelectItem>
                              <SelectItem value="independent">Independent Managers</SelectItem>
                              <SelectItem value="company">Company Managers</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {filterType === "company" && (
                          <div className="flex items-center gap-2">
                            <Building className="w-4 h-4 text-slate-500" />
                            <Select
                              value={selectedCompanyFilter}
                              onValueChange={setSelectedCompanyFilter}
                            >
                              <SelectTrigger className="w-48">
                                <SelectValue placeholder="Filter by company" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="all">All Companies</SelectItem>
                                {managementCompanies.map((company) => (
                                  <SelectItem key={company.id} value={company.id}>
                                    {company.company_name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}

                        <div className="ml-auto text-sm text-slate-600">
                          Showing {filteredAndSearchedManagers.length} of {managers.length} managers
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Managers List */}
                  <div className="space-y-6">
                    {isLoading ? (
                      <div className="grid gap-6">
                        {Array(3).fill(0).map((_, i) => (
                          <Card key={i} className="animate-pulse bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                            <CardContent className="p-6">
                              <Skeleton className="h-6 w-48 mb-4" />
                              <Skeleton className="h-4 w-full mb-2" />
                              <Skeleton className="h-4 w-2/3" />
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    ) : filteredAndSearchedManagers.length === 0 ? (
                      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                        <CardContent className="flex flex-col items-center justify-center py-12">
                          <UserIcon className="w-12 h-12 text-slate-400 mb-4" />
                          <h3 className="text-lg font-semibold text-slate-600 mb-2">
                            No Managers Found
                          </h3>
                          <p className="text-slate-500 text-center mb-4">
                            {searchQuery
                              ? "No managers match your search criteria. Try adjusting your search terms or filters."
                              : filterType === "all"
                              ? "Start by adding your first property manager."
                              : `No ${filterType === "independent" ? "independent" : "company"} managers found under the current filter.`}
                          </p>
                          {!searchQuery && (
                            <Button onClick={() => setShowAddManager(true)}>
                              <Plus className="w-4 h-4 mr-2" />
                              Add Manager
                            </Button>
                          )}
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="grid gap-6">
                        {filteredAndSearchedManagers.map((manager) => {
                          const company = getManagerCompany(manager);
                          const managedProperties = getManagedProperties(manager.id);
                          const earnings = getManagerEarnings(manager.id);

                          return (
                            <Card
                              key={manager.id}
                              className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-shadow"
                            >
                              <CardContent className="p-6">
                                <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
                                  <div className="flex items-center gap-4 mb-4 md:mb-0">
                                    <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl text-white">
                                      <UserIcon className="w-6 h-6" />
                                    </div>
                                    <div>
                                      <h3 className="font-bold text-slate-800 text-lg">
                                        {manager.name}
                                      </h3>
                                      {company ? (
                                        <p className="text-sm text-slate-600 mt-1">
                                          <Building className="w-3 h-3 inline mr-1" />
                                          {company.company_name}
                                          {manager.position && ` • ${manager.position}`}
                                        </p>
                                      ) : (
                                        <p className="text-sm text-slate-600 mt-1">
                                          <UserIcon className="w-3 h-3 inline mr-1" />
                                          Independent Manager
                                          {manager.position && ` • ${manager.position}`}
                                        </p>
                                      )}
                                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 mt-1">
                                        {manager.email && (
                                          <span className="flex items-center gap-1">
                                            <Mail className="w-3 h-3" />
                                            {manager.email}
                                          </span>
                                        )}
                                        {manager.phone && (
                                          <span className="flex items-center gap-1">
                                            <Phone className="w-3 h-3" />
                                            {manager.phone}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleViewManager(manager)}
                                    >
                                      <Eye className="w-4 h-4 mr-2" />
                                      View
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleEditManager(manager)}
                                    >
                                      <Edit className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() =>
                                        handleDeleteManager(manager.id, manager.name)
                                      }
                                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-4 border-t border-slate-200">
                                  <div className="text-center">
                                    <p className="text-2xl font-bold text-blue-600">
                                      {managedProperties.length}
                                    </p>
                                    <p className="text-xs text-slate-500 uppercase tracking-wide">
                                      Properties Managed
                                    </p>
                                  </div>
                                  <div className="text-center">
                                    <p className="text-2xl font-bold text-green-600">
                                      {formatCurrency(earnings, "USD")}
                                    </p>
                                    <p className="text-xs text-slate-500 uppercase tracking-wide">
                                      Total Earnings
                                    </p>
                                  </div>
                                  <div className="text-center">
                                    <Badge
                                      className={
                                        manager.is_active
                                          ? "bg-green-100 text-green-800"
                                          : "bg-red-100 text-red-800"
                                      }
                                    >
                                      {manager.is_active ? "Active" : "Inactive"}
                                    </Badge>
                                    <p className="text-xs text-slate-500 uppercase tracking-wide mt-1">
                                      Status
                                    </p>
                                  </div>
                                  <div className="text-center">
                                    <p className="text-2xl font-bold text-purple-600">
                                      {managedProperties.filter((p) => p.status === "occupied").length}
                                    </p>
                                    <p className="text-xs text-slate-500 uppercase tracking-wide">
                                      Occupied
                                    </p>
                                  </div>
                                </div>

                                {managedProperties.length > 0 && (
                                  <div className="mt-4 pt-4 border-t border-slate-200">
                                    <h4 className="text-sm font-medium text-slate-700 mb-2">
                                      Managed Properties
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                      {managedProperties.slice(0, 3).map((property) => (
                                        <Badge
                                          key={property.id}
                                          variant="outline"
                                          className="text-xs"
                                        >
                                          {property.name}
                                        </Badge>
                                      ))}
                                      {managedProperties.length > 3 && (
                                        <Badge
                                          variant="outline"
                                          className="text-xs bg-slate-100"
                                        >
                                          +{managedProperties.length - 3} more
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </TabsContent>

                {/* Management Companies Tab */}
                <TabsContent value="companies" className="space-y-6">
                  <div className="flex justify-end">
                    <Button onClick={() => setShowAddCompany(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Company
                    </Button>
                  </div>

                  {/* Companies List */}
                  <div className="space-y-6">
                    {isLoading ? (
                      <div className="grid gap-6">
                        {Array(3).fill(0).map((_, i) => (
                          <Card key={i} className="animate-pulse bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                            <CardContent className="p-6">
                              <Skeleton className="h-6 w-48 mb-4" />
                              <Skeleton className="h-4 w-full mb-2" />
                              <Skeleton className="h-4 w-2/3" />
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    ) : filteredAndSearchedCompanies.length === 0 ? (
                      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                        <CardContent className="flex flex-col items-center justify-center py-12">
                          <Building2 className="w-12 h-12 text-slate-400 mb-4" />
                          <h3 className="text-lg font-semibold text-slate-600 mb-2">
                            No Management Companies Found
                          </h3>
                          <p className="text-slate-500 text-center mb-4">
                            {searchQuery
                              ? "No companies match your search criteria."
                              : "Start by adding your first management company."}
                          </p>
                          {!searchQuery && (
                            <Button onClick={() => setShowAddCompany(true)}>
                              <Plus className="w-4 h-4 mr-2" />
                              Add Company
                            </Button>
                          )}
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="grid gap-6">
                        {filteredAndSearchedCompanies.map((company) => {
                          const companyManagers = getCompanyManagers(company.id);
                          const companyProperties = getCompanyProperties(company.id);
                          const companyEarnings = getCompanyEarnings(company.id);

                          return (
                            <ManagementCompanyCard
                              key={company.id}
                              company={company}
                              managers={companyManagers}
                              properties={companyProperties}
                              earnings={companyEarnings}
                              onEdit={() => handleEditCompany(company)}
                              onDelete={() => handleDeleteCompany(company.id, company.company_name)}
                              formatCurrency={formatCurrency}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Forms */}
        <AnimatePresence>
          {showAddManager && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <PropertyManagerForm
                isOpen={showAddManager}
                onClose={() => {
                  setShowAddManager(false);
                  setEditingManager(null);
                }}
                onSubmit={handleSubmitManager}
                manager={editingManager}
                companies={managementCompanies}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showAddCompany && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <ManagementCompanyForm
                isOpen={showAddCompany}
                onClose={() => {
                  setShowAddCompany(false);
                  setEditingCompany(null);
                }}
                onSubmit={handleSubmitCompany}
                company={editingCompany}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modals */}
        {viewingManager && (
          <PropertyManagerViewModal
            isOpen={!!viewingManager}
            onClose={() => setViewingManager(null)}
            manager={viewingManager}
            managementCompany={getManagerCompany(viewingManager)}
            managedProperties={getManagedProperties(viewingManager.id)}
            transactions={transactions.filter(t =>
                getManagedProperties(viewingManager.id).some(p => p.id === t.property_id)
            )}
            managementFees={managementFees}
          />
        )}

        <PropertyAssignmentModal
          isOpen={showAssignmentModal}
          onClose={() => setShowAssignmentModal(false)}
          onSave={handleSaveAssignments}
          properties={properties.filter(p => p.ownership_type === 'managing')}
          managers={managers}
          managementCompanies={managementCompanies}
        />
      </div>
    </div>
  );
}
