import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Archive, 
  Gavel, 
  ShieldCheck, 
  Search, 
  Calendar,
  Building2,
  Users,
  Trash2,
  RotateCcw,
  Eye
} from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/components/ui/use-toast';
import { LegalCase } from '@/api/entities';
import { ComplianceCheck } from '@/api/entities';
import { Property } from '@/api/entities';
import { Tenant } from '@/api/entities';
import { User } from '@/api/entities';

export default function ArchivedLegalItems() {
  const [archivedCases, setArchivedCases] = useState([]);
  const [archivedCompliance, setArchivedCompliance] = useState([]);
  const [properties, setProperties] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [selectedTab, setSelectedTab] = useState('cases');
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [user, casesData, complianceData, propertiesData, tenantsData] = await Promise.all([
        User.me(),
        LegalCase.list('-resolution_date'),
        ComplianceCheck.list('-completion_date'),
        Property.list('-created_date'),
        Tenant.list('-created_date')
      ]);
      
      setCurrentUser(user);
      
      // Filter for archived/completed items
      const resolvedCases = casesData.filter(c => c.status === 'resolved' || c.status === 'dismissed' || c.status === 'archived');
      const completedCompliance = complianceData.filter(c => c.status === 'completed' || c.status === 'archived');
      
      setArchivedCases(resolvedCases);
      setArchivedCompliance(completedCompliance);
      setProperties(propertiesData);
      setTenants(tenantsData);
    } catch (error) {
      console.error('Error loading archived data:', error);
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

  const handleRestore = async (item, type) => {
    try {
      const updateData = { ...item, status: type === 'case' ? 'in_progress' : 'pending' };
      
      if (type === 'case') {
        await LegalCase.update(item.id, updateData);
      } else {
        await ComplianceCheck.update(item.id, updateData);
      }
      
      toast({
        title: "Item Restored",
        description: `${type === 'case' ? 'Legal case' : 'Compliance check'} has been restored to active status.`
      });
      
      loadData();
    } catch (error) {
      console.error('Error restoring item:', error);
      toast({
        title: "Error",
        description: "Failed to restore item. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handlePermanentDelete = async (itemId, type) => {
    if (window.confirm(`Are you sure you want to permanently delete this ${type}? This action cannot be undone.`)) {
      try {
        if (type === 'case') {
          await LegalCase.delete(itemId);
        } else {
          await ComplianceCheck.delete(itemId);
        }
        
        toast({
          title: "Item Deleted",
          description: `${type === 'case' ? 'Legal case' : 'Compliance check'} has been permanently deleted.`
        });
        
        loadData();
      } catch (error) {
        console.error('Error deleting item:', error);
        toast({
          title: "Error",
          description: "Failed to delete item. Please try again.",
          variant: "destructive"
        });
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'resolved':
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'dismissed':
        return 'bg-gray-100 text-gray-800';
      case 'archived':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const filteredCases = archivedCases.filter(item => {
    const matchesSearch = !searchTerm || 
      item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getPropertyName(item.property_id)?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || item.case_type === filterCategory;
    
    return matchesSearch && matchesCategory;
  });

  const filteredCompliance = archivedCompliance.filter(item => {
    const matchesSearch = !searchTerm || 
      item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getPropertyName(item.property_id)?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
              Archived Legal & Compliance
            </h1>
            <p className="text-slate-600 font-medium">
              View and manage completed legal cases and compliance checks
            </p>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <Archive className="w-5 h-5" />
            <span className="font-medium">Archive</span>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200">
          <CardContent className="p-6 space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-grow">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <Input
                  placeholder="Search archived items..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-slate-300 focus:border-slate-500"
                />
              </div>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="eviction">Eviction</SelectItem>
                  <SelectItem value="dispute">Dispute</SelectItem>
                  <SelectItem value="breach">Breach</SelectItem>
                  <SelectItem value="safety">Safety</SelectItem>
                  <SelectItem value="legal">Legal</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="financial">Financial</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="cases">
              Archived Legal Cases ({filteredCases.length})
            </TabsTrigger>
            <TabsTrigger value="compliance">
              Archived Compliance ({filteredCompliance.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="cases" className="space-y-4">
            {isLoading ? (
              <div className="text-center py-8">Loading archived cases...</div>
            ) : filteredCases.length === 0 ? (
              <Card className="bg-white/80 backdrop-blur-sm">
                <CardContent className="p-12 text-center">
                  <Archive className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                  <h3 className="text-xl font-semibold text-slate-600 mb-2">
                    No Archived Legal Cases
                  </h3>
                  <p className="text-slate-500">
                    Completed legal cases will appear here for future reference.
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredCases.map((legalCase) => (
                <Card key={legalCase.id} className="bg-white/80 backdrop-blur-sm border-slate-200 hover:shadow-lg transition-all">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-grow">
                        <div className="flex items-center gap-3 mb-2">
                          <Gavel className="w-5 h-5 text-slate-600" />
                          <h3 className="text-lg font-semibold text-slate-800">
                            {legalCase.title}
                          </h3>
                          <Badge className={getStatusColor(legalCase.status)}>
                            {legalCase.status}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-600 mb-3">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4" />
                            {getPropertyName(legalCase.property_id)}
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            {getTenantName(legalCase.tenant_id)}
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            {legalCase.resolution_date && format(new Date(legalCase.resolution_date), 'MMM d, yyyy')}
                          </div>
                        </div>
                        <p className="text-slate-700 mb-2">{legalCase.description}</p>
                        {legalCase.outcome && (
                          <div className="bg-green-50 border border-green-200 p-3 rounded-lg">
                            <p className="text-sm font-medium text-green-800">Outcome:</p>
                            <p className="text-sm text-green-700">{legalCase.outcome}</p>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRestore(legalCase, 'case')}
                          title="Restore to active"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePermanentDelete(legalCase.id, 'case')}
                          title="Permanently delete"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="compliance" className="space-y-4">
            {isLoading ? (
              <div className="text-center py-8">Loading archived compliance checks...</div>
            ) : filteredCompliance.length === 0 ? (
              <Card className="bg-white/80 backdrop-blur-sm">
                <CardContent className="p-12 text-center">
                  <Archive className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                  <h3 className="text-xl font-semibold text-slate-600 mb-2">
                    No Archived Compliance Checks
                  </h3>
                  <p className="text-slate-500">
                    Completed compliance checks will appear here for future reference.
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredCompliance.map((complianceItem) => (
                <Card key={complianceItem.id} className="bg-white/80 backdrop-blur-sm border-slate-200 hover:shadow-lg transition-all">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-grow">
                        <div className="flex items-center gap-3 mb-2">
                          <ShieldCheck className="w-5 h-5 text-slate-600" />
                          <h3 className="text-lg font-semibold text-slate-800">
                            {complianceItem.title}
                          </h3>
                          <Badge className={getStatusColor(complianceItem.status)}>
                            {complianceItem.status}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-600 mb-3">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4" />
                            {getPropertyName(complianceItem.property_id)}
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            {complianceItem.completion_date && format(new Date(complianceItem.completion_date), 'MMM d, yyyy')}
                          </div>
                          {complianceItem.certificate_number && (
                            <div className="text-sm">
                              <span className="font-medium">Cert #:</span> {complianceItem.certificate_number}
                            </div>
                          )}
                        </div>
                        <p className="text-slate-700 mb-2">{complianceItem.description}</p>
                        {complianceItem.next_due_date && (
                          <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
                            <p className="text-sm font-medium text-blue-800">
                              Next Due: {format(new Date(complianceItem.next_due_date), 'MMM d, yyyy')}
                            </p>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRestore(complianceItem, 'compliance')}
                          title="Restore to active"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePermanentDelete(complianceItem.id, 'compliance')}
                          title="Permanently delete"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}