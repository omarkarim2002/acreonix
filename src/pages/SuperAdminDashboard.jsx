
import React, { useState, useEffect } from 'react';
import { BusinessAccount } from '@/api/entities';
import { EmployeeAccount } from '@/api/entities';
import { Property } from '@/api/entities';
import { PropertyOwner } from '@/api/entities';
import { Transaction } from '@/api/entities';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  Building, 
  Users, 
  Search, 
  TrendingUp, 
  DollarSign,
  BarChart3,
  Eye,
  Crown,
  Building2,
  MapPin,
  UserCheck,
  Calendar
} from 'lucide-react';
import { format } from 'date-fns';
import { useCurrency } from "@/components/contexts/CurrencyContext";
import { convertCurrency, formatCurrency } from "@/components/utils/currency";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import SupabaseUserSync from '../components/admin/SupabaseUserSync';

export default function SuperAdminDashboard() {
  const [businesses, setBusinesses] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [properties, setProperties] = useState([]);
  const [propertyOwners, setPropertyOwners] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedView, setSelectedView] = useState('businesses');
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBusinesses: 0,
    totalEmployees: 0,
    totalProperties: 0,
    totalRevenue: 0
  });

  const { globalCurrency } = useCurrency();

  useEffect(() => {
    checkSuperAdminAccess();
  }, []);

  const checkSuperAdminAccess = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      // Check if user is super admin
      if (user.email === 'okarim424@gmail.com') {
        loadAllData();
      } else {
        // Redirect non-super-admin users
        window.location.href = '/Dashboard';
      }
    } catch (error) {
      console.error("Error checking super admin access:", error);
      window.location.href = '/Dashboard';
    }
  };

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [businessData, employeeData, propertyData, ownerData, transactionData] = await Promise.all([
        BusinessAccount.list('-created_date'),
        EmployeeAccount.list('-created_date'),
        Property.list('-created_date'),
        PropertyOwner.list('-created_date'),
        Transaction.list('-date', 500)
      ]);

      setBusinesses(businessData);
      setEmployees(employeeData);
      setProperties(propertyData);
      setPropertyOwners(ownerData);
      setTransactions(transactionData);

      // Calculate stats
      const totalRevenue = transactionData
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

      setStats({
        totalBusinesses: businessData.length,
        totalEmployees: employeeData.length,
        totalProperties: propertyData.length,
        totalRevenue
      });
    } catch (error) {
      console.error("Error loading super admin data:", error);
    }
    setIsLoading(false);
  };

  const getEmployeeCount = (businessId) => {
    return employees.filter(e => e.business_account_id === businessId).length;
  };

  const getPropertyCount = (businessOwnerEmail) => {
    return properties.filter(p => p.created_by_user === businessOwnerEmail).length;
  };

  const getOwnerName = (ownerId) => {
    const owner = propertyOwners.find(o => o.id === ownerId);
    return owner?.name || 'Unknown Owner';
  };

  const getPropertyCreator = (createdByUser) => {
    const business = businesses.find(b => b.business_owner_email === createdByUser);
    return business?.business_name || createdByUser || 'Unknown';
  };

  const filteredBusinesses = businesses.filter(business =>
    business.business_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    business.business_owner_email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredEmployees = employees.filter(employee =>
    employee.employee_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.employee_email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredProperties = properties.filter(property =>
    property.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    property.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    property.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getOwnerName(property.owner_id).toLowerCase().includes(searchTerm.toLowerCase()) ||
    getPropertyCreator(property.created_by_user).toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-slate-200 rounded w-1/3"></div>
            <div className="grid grid-cols-4 gap-4">
              {[1,2,3,4].map(i => (
                <div key={i} className="h-24 bg-slate-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Shield className="w-8 h-8 text-red-600" />
              <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
                Super Admin Dashboard
              </h1>
            </div>
            <p className="text-slate-600 font-medium">
              Complete oversight of all Acreonix businesses and users
            </p>
          </div>
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <Crown className="w-4 h-4 mr-1" />
            Super Administrator
          </Badge>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Building className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-blue-700">Total Businesses</p>
                  <p className="text-2xl font-bold text-blue-900">{stats.totalBusinesses}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-green-700">Total Employees</p>
                  <p className="text-2xl font-bold text-green-900">{stats.totalEmployees}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Building2 className="w-8 h-8 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-purple-700">Total Properties</p>
                  <p className="text-2xl font-bold text-purple-900">{stats.totalProperties}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <DollarSign className="w-8 h-8 text-amber-600" />
                <div>
                  <p className="text-sm font-medium text-amber-700">Platform Revenue</p>
                  <p className="text-2xl font-bold text-amber-900">{formatCurrency(stats.totalRevenue, globalCurrency)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
            <Select value={selectedView} onValueChange={setSelectedView}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="businesses">Business Accounts</SelectItem>
                <SelectItem value="employees">Employee Accounts</SelectItem>
                <SelectItem value="properties">All Properties</SelectItem>
                <SelectItem value="supabase-sync">Supabase Sync</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Supabase Sync View */}
        {selectedView === 'supabase-sync' && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-slate-800 mb-2">
                Database Synchronization
              </h2>
              <p className="text-slate-600">
                Manage user synchronization between Base44 and your Supabase database
              </p>
            </div>
            <SupabaseUserSync />
          </div>
        )}

        {/* Business Accounts View */}
        {selectedView === 'businesses' && (
          <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-800">
                <Building className="w-5 h-5 text-slate-600" />
                Business Accounts ({filteredBusinesses.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredBusinesses.map((business) => (
                  <div key={business.id} className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-bold text-slate-800">{business.business_name}</h3>
                          <Badge className="bg-blue-100 text-blue-800 capitalize">
                            {business.business_type.replace('_', ' ')}
                          </Badge>
                          <Badge className="bg-green-100 text-green-800 capitalize">
                            {business.subscription_plan}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-600 mb-1">
                          Owner: {business.business_owner_email}
                        </p>
                        <p className="text-sm text-slate-500 mb-2">
                          Created: {format(new Date(business.created_date), 'MMM d, yyyy')}
                        </p>
                        <div className="flex gap-4 text-sm text-slate-600">
                          <span>Employees: {getEmployeeCount(business.id)}/{business.max_employees}</span>
                          <span>Properties: {getPropertyCount(business.business_owner_email)}</span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Employee Accounts View */}
        {selectedView === 'employees' && (
          <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-800">
                <Users className="w-5 h-5 text-slate-600" />
                Employee Accounts ({filteredEmployees.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredEmployees.map((employee) => {
                  const business = businesses.find(b => b.id === employee.business_account_id);
                  return (
                    <div key={employee.id} className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-slate-800">{employee.employee_name}</h3>
                            <Badge className="bg-purple-100 text-purple-800 capitalize">
                              {employee.role.replace('_', ' ')}
                            </Badge>
                            <Badge variant="outline" className={
                              employee.status === 'active' ? 'border-green-200 text-green-700' :
                              employee.status === 'pending' ? 'border-yellow-200 text-yellow-700' :
                              'border-red-200 text-red-700'
                            }>
                              {employee.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600 mb-1">{employee.employee_email}</p>
                          <p className="text-sm text-slate-500 mb-1">
                            Business: {business?.business_name || 'Unknown'}
                          </p>
                          <p className="text-sm text-slate-500">
                            Department: {employee.department || 'Not specified'}
                          </p>
                        </div>
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-2" />
                          View Permissions
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* All Properties View */}
        {selectedView === 'properties' && (
          <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-800">
                <Building2 className="w-5 h-5 text-slate-600" />
                All Properties ({filteredProperties.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredProperties.map((property) => {
                  const convertedRent = convertCurrency(
                    property.monthly_rent || 0, 
                    property.currency || 'USD', 
                    globalCurrency
                  );
                  
                  return (
                    <div key={property.id} className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-bold text-slate-800">{property.name}</h3>
                            <Badge className="bg-blue-100 text-blue-800 capitalize">
                              {property.property_type}
                            </Badge>
                            <Badge variant="outline" className={
                              property.status === 'occupied' ? 'border-green-200 text-green-700 bg-green-50' :
                              property.status === 'vacant' ? 'border-yellow-200 text-yellow-700 bg-yellow-50' :
                              'border-red-200 text-red-700 bg-red-50'
                            }>
                              {property.status}
                            </Badge>
                          </div>
                          
                          <div className="grid md:grid-cols-2 gap-4 text-sm">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <MapPin className="w-4 h-4 text-slate-500" />
                                <span className="text-slate-600">{property.address}</span>
                              </div>
                              <div className="flex items-center gap-2 mb-1">
                                <UserCheck className="w-4 h-4 text-slate-500" />
                                <span className="text-slate-600">Owner: {getOwnerName(property.owner_id)}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-slate-500" />
                                <span className="text-slate-600">Added: {format(new Date(property.created_date), 'MMM d, yyyy')}</span>
                              </div>
                            </div>
                            
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <CurrencyIcon currency={globalCurrency} className="w-4 h-4 text-green-600" />
                                <span className="text-slate-600">
                                  Rent: {formatCurrency(convertedRent, globalCurrency)}
                                  {property.currency !== globalCurrency && (
                                    <span className="text-xs text-slate-400 ml-1">
                                      (orig: {formatCurrency(property.monthly_rent || 0, property.currency)} {property.currency})
                                    </span>
                                  )}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 mb-1">
                                <Building className="w-4 h-4 text-slate-500" />
                                <span className="text-slate-600">Managed by: {getPropertyCreator(property.created_by_user)}</span>
                              </div>
                              {property.city && (
                                <div className="text-slate-500">
                                  City: {property.city}
                                </div>
                              )}
                            </div>
                          </div>
                          
                          {property.description && (
                            <p className="text-sm text-slate-500 mt-2 italic">
                              {property.description}
                            </p>
                          )}
                        </div>
                        
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
