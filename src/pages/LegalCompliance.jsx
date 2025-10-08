
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Gavel,
  ShieldCheck,
  FileText,
  AlertTriangle,
  Calendar,
  Plus,
  Download,
  Upload,
  CheckCircle,
  Clock,
  XCircle,
  Trash2,
  Archive,
  Search,
  Filter,
  Scale
} from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/components/ui/use-toast';
import { LegalCase } from '@/api/entities';
import { ComplianceCheck } from '@/api/entities';
import { Property } from '@/api/entities';
import { Tenant } from '@/api/entities';
import { User } from '@/api/entities';
import { AnimatePresence, motion } from 'framer-motion';

const regulatoryUpdates = [
  {
    id: 1,
    title: 'New Tenant Protection Laws - 2024',
    date: '2024-01-20',
    category: 'tenant_rights',
    summary: 'Updated regulations on tenant eviction procedures and rent increase limits.',
    impact: 'high',
    jurisdiction: 'UK'
  },
  {
    id: 2,
    title: 'Building Safety Act Updates',
    date: '2024-01-15',
    category: 'safety',
    summary: 'New requirements for building safety certificates and inspections.',
    impact: 'medium',
    jurisdiction: 'UK'
  }
];

export default function LegalCompliance() {
  const [legalCases, setLegalCases] = useState([]);
  const [complianceChecks, setComplianceChecks] = useState([]);
  const [properties, setProperties] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('cases');
  const [showNewCaseForm, setShowNewCaseForm] = useState(false);
  const [showNewComplianceForm, setShowNewComplianceForm] = useState(false);
  const [editingCase, setEditingCase] = useState(null);
  const [editingCompliance, setEditingCompliance] = useState(null);
  const [newCase, setNewCase] = useState({
    case_type: '',
    property_id: '',
    tenant_id: '',
    title: '',
    description: '',
    priority: 'medium',
    date_started: new Date().toISOString().split('T')[0]
  });
  const [newComplianceItem, setNewComplianceItem] = useState({
    title: '',
    category: 'legal',
    property_id: '',
    due_date: '',
    description: ''
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    property: 'all'
  });
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const userEmail = user.email;

      const [casesData, checksData, propertiesData, tenantsData] = await Promise.all([
        LegalCase.filter({ created_by_user: userEmail }, '-date_started'),
        ComplianceCheck.filter({ created_by_user: userEmail }, '-due_date'),
        Property.filter({ created_by_user: userEmail }),
        Tenant.filter({ created_by_user: userEmail })
      ]);

      setLegalCases(casesData || []);
      setComplianceChecks(checksData || []);
      setProperties(propertiesData || []);
      setTenants(tenantsData || []);
    } catch (error) {
      console.error('Error loading legal/compliance data:', error);
      toast({
        title: "Error loading data",
        description: "Failed to fetch legal cases or compliance checks.",
        variant: "destructive"
      });
      setLegalCases([]);
      setComplianceChecks([]);
      setProperties([]);
      setTenants([]);
    }
    setIsLoading(false);
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
      case 'resolved':
      case 'archived':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress':
      case 'ongoing':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending':
      case 'upcoming':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'overdue':
      case 'urgent':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-amber-100 text-amber-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const handleCreateCase = async () => {
    try {
      if (!newCase.title || !newCase.case_type || !newCase.property_id || !newCase.tenant_id || !newCase.description) {
        toast({
          title: "Missing Information",
          description: "Please fill in all required fields for the legal case.",
          variant: "destructive"
        });
        return;
      }

      const caseData = {
        ...newCase,
        status: 'pending',
        created_by_user: currentUser?.email
      };

      await LegalCase.create(caseData);

      toast({
        title: "Legal Case Created",
        description: "New legal case has been added to the system."
      });

      setShowNewCaseForm(false);
      setNewCase({
        case_type: '',
        property_id: '',
        tenant_id: '',
        title: '',
        description: '',
        priority: 'medium',
        date_started: new Date().toISOString().split('T')[0]
      });

      loadData();
    } catch (error) {
      console.error('Error creating legal case:', error);
      toast({
        title: "Error",
        description: "Failed to create legal case. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleCreateComplianceItem = async () => {
    try {
      if (!newComplianceItem.title || !newComplianceItem.property_id || !newComplianceItem.due_date || !newComplianceItem.description) {
        toast({
          title: "Missing Information",
          description: "Please fill in all required fields for the compliance check.",
          variant: "destructive"
        });
        return;
      }

      const complianceData = {
        ...newComplianceItem,
        status: 'upcoming',
        created_by_user: currentUser?.email
      };

      await ComplianceCheck.create(complianceData);

      toast({
        title: "Compliance Item Added",
        description: "New compliance check has been added to the system."
      });

      setShowNewComplianceForm(false);
      setNewComplianceItem({
        title: '',
        category: 'legal',
        property_id: '',
        due_date: '',
        description: ''
      });

      loadData();
    } catch (error) {
      console.error('Error creating compliance item:', error);
      toast({
        title: "Error",
        description: "Failed to create compliance item. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleDeleteCase = async (caseId) => {
    if (window.confirm("Are you sure you want to delete this legal case? This action cannot be undone.")) {
      try {
        await LegalCase.delete(caseId);
        toast({
          title: "Legal Case Deleted",
          description: "Legal case has been removed."
        });
        loadData();
      } catch (error) {
        console.error('Error deleting legal case:', error);
        toast({
          title: "Error",
          description: "Failed to delete legal case. Please try again.",
          variant: "destructive"
        });
      }
    }
  };

  const handleDeleteCompliance = async (complianceId) => {
    if (window.confirm("Are you sure you want to delete this compliance check? This action cannot be undone.")) {
      try {
        await ComplianceCheck.delete(complianceId);
        toast({
          title: "Compliance Check Deleted",
          description: "Compliance check has been removed."
        });
        loadData();
      } catch (error) {
        console.error('Error deleting compliance check:', error);
        toast({
          title: "Error",
          description: "Failed to delete compliance check. Please try again.",
          variant: "destructive"
        });
      }
    }
  };

  const handleArchiveItem = async (item, type) => {
    let successMessage = '';
    let errorMessage = '';
    let updateData;
    try {
      if (type === 'case') {
        updateData = {
          ...item,
          status: 'resolved',
          resolution_date: new Date().toISOString().split('T')[0]
        };
        await LegalCase.update(item.id, updateData);
        successMessage = "Legal case marked as resolved and archived.";
        errorMessage = "Failed to archive legal case. Please try again.";
      } else {
        updateData = {
          ...item,
          status: 'completed',
          completion_date: new Date().toISOString().split('T')[0]
        };
        await ComplianceCheck.update(item.id, updateData);
        successMessage = "Compliance check marked as completed and archived.";
        errorMessage = "Failed to archive compliance check. Please try again.";
      }

      toast({
        title: "Item Archived",
        description: successMessage
      });

      loadData();
    } catch (error) {
      console.error('Error archiving item:', error);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    }
  };

  const getPropertyName = (propertyId) => {
    const property = properties.find(p => p.id === propertyId);
    return property?.name || 'Unknown Property';
  };

  const getTenantName = (tenantId) => {
    const tenant = tenants.find(t => t.id === tenantId);
    return tenant?.name || 'Unknown Tenant';
  };

  const handleCardClick = (tab, status) => {
    setActiveTab(tab);
    setFilters(prevFilters => ({
      ...prevFilters,
      status: status,
      property: 'all',
      priority: 'all'
    }));
    setSearchQuery('');
  };

  const clearFilter = () => {
    setFilters({
      status: 'all',
      priority: 'all',
      property: 'all'
    });
    setSearchQuery('');
  };

  const filterItems = (items, type) => {
    return items.filter(item => {
      const matchesSearch = searchQuery
        ? (item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
           item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
           (type === 'case' && (item.case_type?.toLowerCase().includes(searchQuery.toLowerCase()) || getTenantName(item.tenant_id)?.toLowerCase().includes(searchQuery.toLowerCase()))) ||
           (type === 'compliance' && item.category?.toLowerCase().includes(searchQuery.toLowerCase())) ||
           getPropertyName(item.property_id)?.toLowerCase().includes(searchQuery.toLowerCase()))
        : true;

      const matchesStatus = filters.status !== 'all'
        ? item.status === filters.status
        : true;

      const matchesPriority = type === 'case' && filters.priority !== 'all'
        ? item.priority === filters.priority
        : true;

      const matchesProperty = filters.property !== 'all'
        ? item.property_id === filters.property
        : true;

      return matchesSearch && matchesStatus && matchesPriority && matchesProperty;
    });
  };

  const filteredCases = filterItems(legalCases, 'case');
  const filteredComplianceItems = filterItems(complianceChecks, 'compliance');

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 min-h-screen flex items-center justify-center">
        <p className="text-xl text-slate-600">Loading Legal & Compliance Hub...</p>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
              Legal & Compliance Hub
            </h1>
            <p className="text-slate-600 font-medium">
              Manage legal processes, compliance requirements, and regulatory updates
            </p>
          </div>
          <Button
            onClick={() => setShowNewCaseForm(true)}
            className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600 shadow-lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Legal Case
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card
            onClick={() => handleCardClick('cases', 'in_progress')}
            className="bg-gradient-to-br from-red-50 to-red-100 border-red-200 hover:shadow-lg hover:border-red-300 transition-all duration-200 cursor-pointer"
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-600 text-sm font-medium">Active Cases</p>
                  <p className="text-2xl font-bold text-red-800">
                    {legalCases.filter(c => c.status === 'in_progress').length}
                  </p>
                </div>
                <Gavel className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>

          <Card
            onClick={() => handleCardClick('cases', 'pending')}
            className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200 hover:shadow-lg hover:border-amber-300 transition-all duration-200 cursor-pointer"
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-amber-600 text-sm font-medium">Pending Actions</p>
                  <p className="text-2xl font-bold text-amber-800">
                    {legalCases.filter(c => c.status === 'pending').length}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-amber-500" />
              </div>
            </CardContent>
          </Card>

          <Card
            onClick={() => handleCardClick('compliance', 'all')}
            className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-lg hover:border-blue-300 transition-all duration-200 cursor-pointer"
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-600 text-sm font-medium">Total Compliance Items</p>
                  <p className="text-2xl font-bold text-blue-800">{complianceChecks.length}</p>
                </div>
                <ShieldCheck className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card
            onClick={() => handleCardClick('cases', 'resolved')}
            className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-lg hover:border-green-300 transition-all duration-200 cursor-pointer"
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-600 text-sm font-medium">Resolved Cases</p>
                  <p className="text-2xl font-bold text-green-800">{legalCases.filter(c => c.status === 'resolved').length}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter Inputs */}
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-grow w-full md:w-auto">
            <Input
              type="text"
              placeholder="Search cases or compliance items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          </div>
          <Select value={filters.status} onValueChange={(val) => setFilters(prev => ({ ...prev, status: val }))}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter by Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="ongoing">Ongoing</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filters.priority} onValueChange={(val) => setFilters(prev => ({ ...prev, priority: val }))}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter by Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filters.property} onValueChange={(val) => setFilters(prev => ({ ...prev, property: val }))}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter by Property" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Properties</SelectItem>
              {properties.map(p => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {(filters.status !== 'all' || filters.property !== 'all' || filters.priority !== 'all' || searchQuery) && (
          <div className="flex items-center justify-center gap-4 bg-slate-100 p-2 rounded-lg">
            <p className="text-sm font-medium text-slate-700">
              Filtering active:
              {filters.status !== 'all' && <span className="font-bold capitalize ml-1">{filters.status.replace('_', ' ')}</span>}
              {filters.priority !== 'all' && <span className="font-bold capitalize ml-1">({filters.priority} priority)</span>}
              {filters.property !== 'all' && <span className="font-bold capitalize ml-1"> for {getPropertyName(filters.property)}</span>}
              {searchQuery && <span className="font-bold capitalize ml-1"> matching "{searchQuery}"</span>}
              <span className="font-bold capitalize ml-1"> in <span className="font-bold capitalize">{activeTab.replace('_', ' ')}</span></span>
            </p>
            <Button variant="ghost" size="sm" onClick={clearFilter}>
              <XCircle className="w-4 h-4 mr-2" />
              Clear Filter
            </Button>
          </div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="cases">Legal Cases</TabsTrigger>
            <TabsTrigger value="compliance">Compliance</TabsTrigger>
            <TabsTrigger value="updates">Regulatory Updates</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Gavel className="w-5 h-5 text-slate-600" />
                    Recent Legal Cases
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {legalCases.slice(0, 3).map(legalCase => (
                    <div key={legalCase.id} className="p-4 border border-slate-200 rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold text-slate-800">{legalCase.title}</h4>
                          <p className="text-sm text-slate-600">
                            {getPropertyName(legalCase.property_id)} - {getTenantName(legalCase.tenant_id)}
                          </p>
                        </div>
                        <Badge className={getStatusColor(legalCase.status)}>
                          {legalCase.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-600 mb-2">{legalCase.description}</p>
                      <div className="flex justify-between items-center text-xs text-slate-500">
                        <span>Started: {format(new Date(legalCase.date_started), 'MMM d, yyyy')}</span>
                        {legalCase.next_hearing_date && (
                          <span>Next: {format(new Date(legalCase.next_hearing_date), 'MMM d, yyyy')}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-slate-600" />
                    Compliance Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {complianceChecks.slice(0, 3).map(item => (
                    <div key={item.id} className="p-4 border border-slate-200 rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold text-slate-800">{item.title}</h4>
                          <p className="text-sm text-slate-600">{getPropertyName(item.property_id)}</p>
                        </div>
                        <Badge className={getStatusColor(item.status)}>
                          {item.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-600 mb-2">{item.description}</p>
                      <p className="text-xs text-slate-500">
                        Due: {format(new Date(item.due_date), 'MMM d, yyyy')}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="cases" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Legal Cases Management</CardTitle>
                  <Button onClick={() => setShowNewCaseForm(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    New Case
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {filteredCases.length > 0 ? (
                    filteredCases.map(legalCase => (
                      <div key={legalCase.id} className="p-6 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-slate-800 mb-1">
                              {legalCase.title}
                            </h3>
                            <p className="text-slate-600">
                              {getPropertyName(legalCase.property_id)} - {getTenantName(legalCase.tenant_id)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getPriorityColor(legalCase.priority)}>
                              {legalCase.priority} priority
                            </Badge>
                            <Badge className={getStatusColor(legalCase.status)}>
                              {legalCase.status.replace('_', ' ')}
                            </Badge>
                          </div>
                        </div>

                        <p className="text-slate-700 mb-4">{legalCase.description}</p>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm mb-4">
                          <div>
                            <p className="text-slate-500">Date Started</p>
                            <p className="font-medium">{format(new Date(legalCase.date_started), 'MMM d, yyyy')}</p>
                          </div>
                          {legalCase.next_hearing_date && (
                            <div>
                              <p className="text-slate-500">Next Hearing</p>
                              <p className="font-medium">{format(new Date(legalCase.next_hearing_date), 'MMM d, yyyy')}</p>
                            </div>
                          )}
                          <div>
                            <p className="text-slate-500">Case Type</p>
                            <p className="font-medium capitalize">{legalCase.case_type?.replace(/_/g, ' ')}</p>
                          </div>
                        </div>

                        <div className="flex gap-2 flex-wrap">
                          <Button variant="outline" size="sm">
                            <FileText className="w-4 h-4 mr-2" />
                            View Documents
                          </Button>
                          <Button variant="outline" size="sm">
                            <Calendar className="w-4 h-4 mr-2" />
                            Schedule Hearing
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleArchiveItem(legalCase, 'case')}
                          >
                            <Archive className="w-4 h-4 mr-2" />
                            Mark Resolved
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteCase(legalCase.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-500">No legal cases found matching the current filter.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="compliance" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
              <CardHeader>
                <div className="flex justify-between items-center">
                    <CardTitle>Compliance Dashboard</CardTitle>
                    <Button onClick={() => setShowNewComplianceForm(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      New Compliance Check
                    </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {filteredComplianceItems.length > 0 ? (
                    filteredComplianceItems.map(item => (
                      <div key={item.id} className="p-6 border border-slate-200 rounded-lg">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-slate-800 mb-1">{item.title}</h3>
                            <p className="text-slate-600">{getPropertyName(item.property_id)}</p>
                          </div>
                          <Badge className={getStatusColor(item.status)}>
                            {item.status}
                          </Badge>
                        </div>

                        <p className="text-slate-700 mb-4">{item.description}</p>

                        <div className="flex justify-between items-center flex-wrap">
                          <div className="text-sm">
                            <p className="text-slate-500">Due Date</p>
                            <p className="font-medium">{format(new Date(item.due_date), 'MMM d, yyyy')}</p>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            <Button variant="outline" size="sm">
                              <Upload className="w-4 h-4 mr-2" />
                              Upload Documents
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleArchiveItem(item, 'compliance')}
                            >
                              Mark Complete
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteCompliance(item.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-500">No compliance items found matching the current filter.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="updates" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
              <CardHeader>
                <CardTitle>Recent Regulatory Updates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {regulatoryUpdates.map(update => (
                    <div key={update.id} className="p-6 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-lg font-semibold text-slate-800">{update.title}</h3>
                        <div className="flex gap-2">
                          <Badge variant="outline">{update.jurisdiction}</Badge>
                          <Badge className={update.impact === 'high' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}>
                            {update.impact} impact
                          </Badge>
                        </div>
                      </div>

                      <p className="text-slate-700 mb-3">{update.summary}</p>

                      <div className="flex justify-between items-center">
                        <p className="text-sm text-slate-500">
                          Published: {format(new Date(update.date), 'MMM d, yyyy')}
                        </p>
                        <Button variant="outline" size="sm">
                          <Download className="w-4 h-4 mr-2" />
                          Read Full Update
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <AnimatePresence>
          {showNewCaseForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            >
              <motion.div
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -50, opacity: 0 }}
                className="w-full max-w-md mx-4"
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Create New Legal Case</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="caseTitle">Case Title</Label>
                      <Input
                        id="caseTitle"
                        value={newCase.title}
                        onChange={(e) => setNewCase({...newCase, title: e.target.value})}
                        placeholder="e.g., Eviction for Apt 101"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="caseType">Case Type</Label>
                      <Select value={newCase.case_type} onValueChange={(value) => setNewCase({...newCase, case_type: value})} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select case type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="eviction">Eviction</SelectItem>
                          <SelectItem value="dispute">Dispute</SelectItem>
                          <SelectItem value="breach">Lease Breach</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="property">Property</Label>
                      <Select value={newCase.property_id} onValueChange={(value) => setNewCase({...newCase, property_id: value})} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select property" />
                        </SelectTrigger>
                        <SelectContent>
                          {properties.map(property => (
                            <SelectItem key={property.id} value={property.id}>
                              {property.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tenant">Tenant</Label>
                      <Select value={newCase.tenant_id} onValueChange={(value) => setNewCase({...newCase, tenant_id: value})} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select tenant" />
                        </SelectTrigger>
                        <SelectContent>
                          {tenants.map(tenant => (
                            <SelectItem key={tenant.id} value={tenant.id}>
                              {tenant.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="priority">Priority</Label>
                      <Select value={newCase.priority} onValueChange={(value) => setNewCase({...newCase, priority: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="dateStarted">Date Started</Label>
                      <Input
                        id="dateStarted"
                        type="date"
                        value={newCase.date_started}
                        onChange={(e) => setNewCase({...newCase, date_started: e.target.value})}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        value={newCase.description}
                        onChange={(e) => setNewCase({...newCase, description: e.target.value})}
                        placeholder="Describe the legal case..."
                        rows={3}
                        required
                      />
                    </div>

                    <div className="flex gap-2 pt-4">
                      <Button onClick={handleCreateCase} className="flex-1">
                        Create Case
                      </Button>
                      <Button variant="outline" onClick={() => setShowNewCaseForm(false)}>
                        Cancel
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showNewComplianceForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            >
              <motion.div
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -50, opacity: 0 }}
                className="w-full max-w-md mx-4"
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Add New Compliance Check</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="complianceTitle">Title</Label>
                      <Input
                        id="complianceTitle"
                        value={newComplianceItem.title}
                        onChange={(e) => setNewComplianceItem({...newComplianceItem, title: e.target.value})}
                        placeholder="e.g., Fire Extinguisher Certification"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="complianceCategory">Category</Label>
                      <Select value={newComplianceItem.category} onValueChange={(value) => setNewComplianceItem({...newComplianceItem, category: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="safety">Safety</SelectItem>
                          <SelectItem value="legal">Legal</SelectItem>
                          <SelectItem value="maintenance">Maintenance</SelectItem>
                          <SelectItem value="financial">Financial</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="complianceProperty">Property</Label>
                      <Select value={newComplianceItem.property_id} onValueChange={(value) => setNewComplianceItem({...newComplianceItem, property_id: value})} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select property" />
                        </SelectTrigger>
                        <SelectContent>
                          {properties.map(property => (
                            <SelectItem key={property.id} value={property.id}>
                              {property.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="complianceDueDate">Due Date</Label>
                      <Input
                        id="complianceDueDate"
                        type="date"
                        value={newComplianceItem.due_date}
                        onChange={(e) => setNewComplianceItem({...newComplianceItem, due_date: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="complianceDescription">Description</Label>
                      <Textarea
                        id="complianceDescription"
                        value={newComplianceItem.description}
                        onChange={(e) => setNewComplianceItem({...newComplianceItem, description: e.target.value})}
                        placeholder="Add details about the compliance check..."
                        rows={3}
                        required
                      />
                    </div>
                    <div className="flex gap-2 pt-4">
                      <Button onClick={handleCreateComplianceItem} className="flex-1">
                        Add Check
                      </Button>
                      <Button variant="outline" onClick={() => setShowNewComplianceForm(false)}>
                        Cancel
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-amber-600 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-amber-800 mb-2">Legal Disclaimer</h3>
                <p className="text-sm text-amber-700 leading-relaxed">
                  The tools and information provided in this Legal & Compliance section are for informational and management purposes only and do not constitute legal advice. Property laws vary by jurisdiction and change frequently. Always consult with a qualified legal professional before taking any legal action or making decisions based on this information. RentFlow assumes no liability for legal outcomes resulting from the use of these tools.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
