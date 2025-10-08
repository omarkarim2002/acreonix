import React, { useState, useEffect } from 'react';
import { MaintenanceRequest } from '@/api/entities';
import { Property } from '@/api/entities';
import { Tenant } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  MessageSquare, 
  Search, 
  Filter, 
  Calendar,
  Building,
  User,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText
} from 'lucide-react';
import { format } from 'date-fns';

export default function TenantComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [properties, setProperties] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date'); // 'date', 'tenant', 'property', 'priority'
  const [filterBy, setFilterBy] = useState({
    status: 'all',
    priority: 'all',
    category: 'all',
    property: 'all',
    tenant: 'all'
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [complaintsData, propertiesData, tenantsData] = await Promise.all([
        MaintenanceRequest.list('-submitted_date'),
        Property.list('-created_date'),
        Tenant.list('-created_date')
      ]);
      
      // Filter to only show complaints submitted by tenants
      const tenantComplaints = complaintsData.filter(request => request.tenant_id);
      
      setComplaints(tenantComplaints);
      setProperties(propertiesData);
      setTenants(tenantsData);
    } catch (error) {
      console.error("Error loading tenant complaints:", error);
    }
    setIsLoading(false);
  };

  const getPropertyName = (propertyId) => {
    const property = properties.find(p => p.id === propertyId);
    return property?.name || 'Unknown Property';
  };

  const getTenantName = (tenantId) => {
    const tenant = tenants.find(t => t.id === tenantId);
    return tenant?.name || 'Unknown Tenant';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'submitted':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'in_progress':
        return <Clock className="w-4 h-4" />;
      case 'submitted':
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const sortedAndFilteredComplaints = complaints
    .filter(complaint => {
      const matchesSearch = !searchTerm || 
        complaint.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        complaint.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        getTenantName(complaint.tenant_id).toLowerCase().includes(searchTerm.toLowerCase()) ||
        getPropertyName(complaint.property_id).toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filterBy.status === 'all' || complaint.status === filterBy.status;
      const matchesPriority = filterBy.priority === 'all' || complaint.priority === filterBy.priority;
      const matchesCategory = filterBy.category === 'all' || complaint.category === filterBy.category;
      const matchesProperty = filterBy.property === 'all' || complaint.property_id === filterBy.property;
      const matchesTenant = filterBy.tenant === 'all' || complaint.tenant_id === filterBy.tenant;
      
      return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesProperty && matchesTenant;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'tenant':
          return getTenantName(a.tenant_id).localeCompare(getTenantName(b.tenant_id));
        case 'property':
          return getPropertyName(a.property_id).localeCompare(getPropertyName(b.property_id));
        case 'priority':
          const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
          return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
        case 'date':
        default:
          return new Date(b.submitted_date) - new Date(a.submitted_date);
      }
    });

  const uniqueCategories = [...new Set(complaints.map(c => c.category))];

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
              Tenant Complaints
            </h1>
            <p className="text-slate-600 font-medium">
              View and manage maintenance requests submitted by tenants
            </p>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-blue-700">Total Complaints</p>
                  <p className="text-2xl font-bold text-blue-900">{complaints.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Clock className="w-8 h-8 text-amber-600" />
                <div>
                  <p className="text-sm font-medium text-amber-700">Pending</p>
                  <p className="text-2xl font-bold text-amber-900">
                    {complaints.filter(c => c.status === 'submitted').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-blue-700">In Progress</p>
                  <p className="text-2xl font-bold text-blue-900">
                    {complaints.filter(c => c.status === 'in_progress').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-green-700">Completed</p>
                  <p className="text-2xl font-bold text-green-900">
                    {complaints.filter(c => c.status === 'completed').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200">
          <CardContent className="p-6 space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input
                placeholder="Search complaints, tenant names, or property names..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-slate-300 focus:border-slate-500"
              />
            </div>

            {/* Filters Row */}
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-600 font-medium">Sort By</label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date">Date Submitted</SelectItem>
                    <SelectItem value="tenant">Tenant Name</SelectItem>
                    <SelectItem value="property">Property Name</SelectItem>
                    <SelectItem value="priority">Priority</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-600 font-medium">Status</label>
                <Select value={filterBy.status} onValueChange={(value) => setFilterBy(prev => ({...prev, status: value}))}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="submitted">Submitted</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-600 font-medium">Priority</label>
                <Select value={filterBy.priority} onValueChange={(value) => setFilterBy(prev => ({...prev, priority: value}))}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-600 font-medium">Category</label>
                <Select value={filterBy.category} onValueChange={(value) => setFilterBy(prev => ({...prev, category: value}))}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {uniqueCategories.map(category => (
                      <SelectItem key={category} value={category}>
                        {category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-600 font-medium">Property</label>
                <Select value={filterBy.property} onValueChange={(value) => setFilterBy(prev => ({...prev, property: value}))}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Properties</SelectItem>
                    {properties.map(property => (
                      <SelectItem key={property.id} value={property.id}>
                        {property.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-600 font-medium">Tenant</label>
                <Select value={filterBy.tenant} onValueChange={(value) => setFilterBy(prev => ({...prev, tenant: value}))}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tenants</SelectItem>
                    {tenants.map(tenant => (
                      <SelectItem key={tenant.id} value={tenant.id}>
                        {tenant.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Active filters count */}
            {Object.values(filterBy).filter(value => value !== 'all').length > 0 && (
              <div className="flex items-center gap-2 pt-2 border-t border-slate-200 mt-4">
                <Filter className="w-4 h-4 text-slate-500" />
                <span className="text-sm text-slate-600">
                  {Object.values(filterBy).filter(value => value !== 'all').length} filter(s) active
                </span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    setSearchTerm('');
                    setFilterBy({
                      status: 'all',
                      priority: 'all',
                      category: 'all',
                      property: 'all',
                      tenant: 'all'
                    });
                  }}
                  className="text-slate-500 hover:text-slate-700 h-7 px-2 py-0.5"
                >
                  Clear all
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results Summary */}
        <div className="flex items-center justify-between">
          <p className="text-slate-600">
            Showing {sortedAndFilteredComplaints.length} of {complaints.length} complaints
          </p>
        </div>

        {/* Complaints List */}
        <div className="space-y-4">
          {isLoading ? (
            Array(5).fill(0).map((_, i) => (
              <div key={i} className="h-24 bg-slate-200 animate-pulse rounded-xl"></div>
            ))
          ) : sortedAndFilteredComplaints.length === 0 ? (
            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
              <CardContent className="p-12 text-center">
                <MessageSquare className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                <h3 className="text-xl font-semibold text-slate-600 mb-2">
                  {searchTerm || Object.values(filterBy).some(v => v !== 'all') ? 'No matching complaints' : 'No tenant complaints yet'}
                </h3>
                <p className="text-slate-500">
                  {searchTerm || Object.values(filterBy).some(v => v !== 'all') ? 'Try adjusting your search terms or filters' : 'Tenant complaints will appear here once submitted'}
                </p>
              </CardContent>
            </Card>
          ) : (
            sortedAndFilteredComplaints.map((complaint) => (
              <Card key={complaint.id} className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-slate-800">{complaint.title}</h3>
                        <Badge className={getPriorityColor(complaint.priority)}>
                          {complaint.priority}
                        </Badge>
                        <Badge className={getStatusColor(complaint.status)}>
                          <div className="flex items-center gap-1">
                            {getStatusIcon(complaint.status)}
                            {complaint.status.replace('_', ' ')}
                          </div>
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-6 text-sm text-slate-600 mb-3">
                        <div className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          <span>{getTenantName(complaint.tenant_id)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Building className="w-4 h-4" />
                          <span>{getPropertyName(complaint.property_id)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{format(new Date(complaint.submitted_date), 'MMM d, yyyy')}</span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {complaint.category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Badge>
                      </div>
                      
                      <p className="text-slate-700 text-sm leading-relaxed">
                        {complaint.description}
                      </p>
                      
                      {complaint.notes && (
                        <div className="mt-3 p-3 bg-slate-50 rounded-lg border">
                          <p className="text-xs font-medium text-slate-600 mb-1">Management Notes:</p>
                          <p className="text-sm text-slate-700">{complaint.notes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {(complaint.estimated_cost || complaint.actual_cost) && (
                    <div className="flex items-center gap-4 text-sm border-t border-slate-200 pt-4">
                      {complaint.estimated_cost && (
                        <div>
                          <span className="text-slate-600">Estimated Cost: </span>
                          <span className="font-semibold">${complaint.estimated_cost.toLocaleString()}</span>
                        </div>
                      )}
                      {complaint.actual_cost && (
                        <div>
                          <span className="text-slate-600">Actual Cost: </span>
                          <span className="font-semibold">${complaint.actual_cost.toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}