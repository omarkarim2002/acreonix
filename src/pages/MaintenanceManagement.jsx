
import React, { useState, useEffect } from "react";
import { MaintenanceRequest } from "@/api/entities";
import { Property } from "@/api/entities";
import { Tenant } from "@/api/entities";
import { Vendor } from "@/api/entities";
import { User } from "@/api/entities";
import { Transaction } from "@/api/entities";
import { FinanceAccount } from "@/api/entities";
import { PropertyShare } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Wrench, CheckSquare } from "lucide-react";
import { AnimatePresence } from "framer-motion";

import MaintenanceRequestForm from "../components/maintenance/MaintenanceRequestForm";
import MaintenanceRequestCard from "../components/maintenance/MaintenanceRequestCard";
import CompleteMaintenanceRequestModal from "../components/maintenance/CompleteMaintenanceRequestModal";
import MaintenanceRequestDetailsModal from "../components/maintenance/MaintenanceRequestDetailsModal";

export default function MaintenanceManagement() {
  const [requests, setRequests] = useState([]);
  const [properties, setProperties] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [financeAccounts, setFinanceAccounts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingRequest, setEditingRequest] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    property: 'all'
  });
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('active');
  const [completingRequest, setCompletingRequest] = useState(null);
  const [viewingRequest, setViewingRequest] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const userEmail = user.email;
      
      const [requestData, propertyData, tenantData, vendorData, accountData, sharesData] = await Promise.all([
        MaintenanceRequest.list('-submitted_date'),
        Property.list('-created_date'),
        Tenant.list('-created_date'),
        Vendor.list('-created_date'),
        FinanceAccount.list(),
        PropertyShare.list()
      ]);

      // Identify all properties user has access to
      const ownProperties = propertyData.filter(p => p.created_by_user === userEmail);
      const acceptedShares = sharesData.filter(s => s.shared_with_email === userEmail && s.status === 'accepted');
      const sharedPropertyIds = acceptedShares.map(s => s.property_id);
      const sharedProperties = propertyData.filter(p => sharedPropertyIds.includes(p.id));
      const accessibleProperties = [...ownProperties, ...sharedProperties].filter((p, index, arr) =>
        arr.findIndex(prop => prop.id === p.id) === index
      );
      const accessiblePropertyIds = accessibleProperties.map(p => p.id);

      // Filter other entities based on accessible properties
      const userRequests = requestData.filter(r => accessiblePropertyIds.includes(r.property_id))
        .sort((a, b) => new Date(b.submitted_date) - new Date(a.submitted_date));
      const userTenants = tenantData.filter(t => accessiblePropertyIds.includes(t.property_id));
      const userVendors = vendorData.filter(v => v.created_by_user === userEmail); // Vendors are user-specific

      setRequests(userRequests);
      setProperties(accessibleProperties);
      setTenants(userTenants);
      setVendors(userVendors);
      setFinanceAccounts(accountData || []);
    } catch (error) {
      console.error("Error loading data:", error);
    }
    setIsLoading(false);
  };

  const handleSubmit = async (requestData) => {
    try {
      const dataWithUser = { ...requestData, created_by_user: currentUser?.email };
      
      if (editingRequest) {
        await MaintenanceRequest.update(editingRequest.id, dataWithUser);
      } else {
        await MaintenanceRequest.create(dataWithUser);
      }
      setShowForm(false);
      setEditingRequest(null);
      loadData();
    } catch (error) {
      console.error("Error saving maintenance request:", error);
    }
  };

  const handleEdit = (request) => {
    setEditingRequest(request);
    setShowForm(true);
  };

  const handleDelete = async (requestId) => {
    if (window.confirm("Are you sure you want to delete this maintenance request?")) {
      try {
        await MaintenanceRequest.delete(requestId);
        loadData();
      } catch (error) {
        console.error("Error deleting maintenance request:", error);
      }
    }
  };
  
  const handleStatusUpdate = async (request, newStatus) => {
    if (newStatus === 'completed') {
      setCompletingRequest(request);
    } else {
      try {
        await MaintenanceRequest.update(request.id, { ...request, status: newStatus });
        loadData();
      } catch (error) {
          console.error("Error updating status:", error);
      }
    }
  };

  const handleCompleteSubmit = async ({ actual_cost, transaction_type, finance_account_id }) => {
    if (!completingRequest) return;
    try {
      // 1. Update the maintenance request
      const updatedRequest = await MaintenanceRequest.update(completingRequest.id, {
        ...completingRequest,
        status: 'completed',
        actual_cost: parseFloat(actual_cost),
        completed_date: new Date().toISOString().split('T')[0]
      });

      // 2. Create the transaction with user association
      await Transaction.create({
        property_id: updatedRequest.property_id,
        type: 'expense',
        category: transaction_type === 'management' ? 'management_expense' : 'maintenance',
        finance_account_id: finance_account_id || null,
        description: `Maintenance: ${updatedRequest.title}`,
        amount: parseFloat(actual_cost),
        date: new Date().toISOString().split('T')[0],
        currency: updatedRequest.currency,
        created_by_user: currentUser?.email,
        payment_method: 'other',
        status: 'completed'
      });

      setCompletingRequest(null);
      loadData();
    } catch (error) {
      console.error("Error completing maintenance request:", error);
    }
  };
  
  const getEntityName = (id, entityList) => {
    const entity = entityList.find(e => e.id === id);
    return entity?.name || 'N/A';
  };

  const activeRequests = requests.filter(r => ['submitted', 'in_progress'].includes(r.status));
  const pastRequests = requests.filter(r => ['completed', 'cancelled'].includes(r.status));

  const applyFilters = (requestList) => {
    return requestList.filter(request => {
      const matchesSearch = !searchQuery || 
        request.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.description?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesPriority = filters.priority === 'all' || request.priority === filters.priority;
      const matchesProperty = filters.property === 'all' || request.property_id === filters.property;
      const matchesStatus = filters.status === 'all' || request.status === filters.status;

      return matchesSearch && matchesPriority && matchesProperty && matchesStatus;
    });
  };
  
  const filteredActiveRequests = applyFilters(activeRequests);
  const filteredPastRequests = applyFilters(pastRequests);

  const renderRequestList = (requestList, isPastList = false) => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      <AnimatePresence>
        {requestList.map((request) => (
          <MaintenanceRequestCard
            key={request.id}
            request={request}
            propertyName={getEntityName(request.property_id, properties)}
            tenantName={getEntityName(request.tenant_id, tenants)}
            vendorName={getEntityName(request.vendor_id, vendors)}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onStatusUpdate={handleStatusUpdate}
            onViewDetails={() => setViewingRequest(request)}
            isPast={isPastList}
          />
        ))}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
              Maintenance Management
            </h1>
            <p className="text-slate-600 font-medium">
              Track and resolve maintenance issues across your properties
            </p>
          </div>
          <Button 
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600 shadow-lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Request
          </Button>
        </div>

        {/* Search, Filters, and Tabs */}
        <div className="p-6 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <Input
              placeholder="Search by title or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="text-xs text-slate-600 font-medium">Priority</label>
              <Select value={filters.priority} onValueChange={(value) => setFilters(prev => ({...prev, priority: value}))}>
                <SelectTrigger><SelectValue placeholder="Select Priority" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-slate-600 font-medium">Property</label>
              <Select value={filters.property} onValueChange={(value) => setFilters(prev => ({...prev, property: value}))}>
                <SelectTrigger><SelectValue placeholder="Select Property" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Properties</SelectItem>
                  {properties.map(prop => (
                    <SelectItem key={prop.id} value={prop.id}>{prop.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {activeTab === 'past' && (
              <div>
                <label className="text-xs text-slate-600 font-medium">Status</label>
                <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({...prev, status: value}))}>
                  <SelectTrigger><SelectValue placeholder="Select Status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="flex items-end">
              <Button 
                variant="outline"
                className="w-full"
                onClick={() => {
                  setSearchQuery('');
                  setFilters({ status: 'all', priority: 'all', property: 'all' });
                }}
              >
                Clear Filters
              </Button>
            </div>
          </div>
          
          <div className="flex-shrink-0 grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg mt-4">
            <Button 
              onClick={() => setActiveTab('active')}
              variant={activeTab === 'active' ? 'primary' : 'ghost'}
              className={`w-full ${activeTab === 'active' ? 'bg-white shadow' : ''}`}
            >
              <Wrench className="w-4 h-4 mr-2" />
              Active Requests
            </Button>
            <Button 
              onClick={() => setActiveTab('past')}
              variant={activeTab === 'past' ? 'primary' : 'ghost'}
              className={`w-full ${activeTab === 'past' ? 'bg-white shadow' : ''}`}
            >
              <CheckSquare className="w-4 h-4 mr-2" />
              Past Requests
            </Button>
          </div>
        </div>

        {/* Form */}
        <AnimatePresence>
          {showForm && (
            <MaintenanceRequestForm
              request={editingRequest}
              properties={properties}
              tenants={tenants}
              vendors={vendors}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingRequest(null);
              }}
            />
          )}
        </AnimatePresence>

        {/* Requests Grid */}
        {isLoading ? (
          <div className="text-center py-10">Loading requests...</div>
        ) : activeTab === 'active' ? (
          filteredActiveRequests.length > 0 ? (
            renderRequestList(filteredActiveRequests)
          ) : (
            <div className="text-center py-10 text-slate-500">No active maintenance requests found.</div>
          )
        ) : (
          filteredPastRequests.length > 0 ? (
            renderRequestList(filteredPastRequests, true)
          ) : (
            <div className="text-center py-10 text-slate-500">No past maintenance requests found.</div>
          )
        )}
      </div>

      {completingRequest && (
        <CompleteMaintenanceRequestModal
          request={completingRequest}
          financeAccounts={financeAccounts}
          onSubmit={handleCompleteSubmit}
          onCancel={() => setCompletingRequest(null)}
        />
      )}

      {viewingRequest && (
        <MaintenanceRequestDetailsModal
          request={viewingRequest}
          propertyName={getEntityName(viewingRequest.property_id, properties)}
          tenantName={getEntityName(viewingRequest.tenant_id, tenants)}
          vendorName={getEntityName(viewingRequest.vendor_id, vendors)}
          onClose={() => setViewingRequest(null)}
        />
      )}
    </div>
  );
}
