
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { PropertyManager } from '@/api/entities';
import { ManagementCompany } from '@/api/entities';
import { Property } from '@/api/entities';
import { Transaction } from '@/api/entities';
import { ManagementFee } from '@/api/entities';
import { Tenant } from '@/api/entities';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Building2,
  Users,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Eye,
  BarChart3,
  PieChart,
  Target,
  CheckCircle,
  AlertTriangle,
  User as UserIcon,
  Building,
  MapPin,
  Calendar,
  Activity,
  Award,
  Zap
} from 'lucide-react';
import { formatCurrency } from '@/components/utils/currency';
import { useCurrency } from '@/components/contexts/CurrencyContext';
import { LineChart, Line, BarChart, Bar, PieChart as RechartsPieChart, Cell, Pie, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, startOfMonth, endOfMonth, addMonths, subMonths, eachMonthOfInterval } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const COLORS = {
  actualEarnings: '#10b981', // Green
  forecastedEarnings: '#3b82f6', // Blue  
  expenses: '#ef4444', // Red
  netIncome: '#8b5cf6', // Purple
  independent: '#f59e0b', // Amber
  company: '#06b6d4', // Cyan
  occupied: '#10b981', // Green
  vacant: '#f59e0b', // Amber
  maintenance: '#ef4444' // Red
};

export default function PropertyManagerDashboard() {
  const [managers, setManagers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [properties, setProperties] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [managementFees, setManagementFees] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('current_month');
  const [viewType, setViewType] = useState('overview');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  
  const { globalCurrency } = useCurrency();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const userEmail = user.email;

      const [managersData, companiesData, propertiesData, transactionsData, feesData, tenantsData] = await Promise.all([
        PropertyManager.filter({ created_by_user: userEmail }),
        ManagementCompany.filter({ created_by_user: userEmail }),
        Property.filter({ created_by_user: userEmail }),
        Transaction.filter({ created_by_user: userEmail }),
        ManagementFee.filter({ created_by_user: userEmail }),
        Tenant.filter({ created_by_user: userEmail })
      ]);

      setManagers(managersData || []);
      setCompanies(companiesData || []);
      setProperties(propertiesData || []);
      setTransactions(transactionsData || []);
      setManagementFees(feesData || []);
      setTenants(tenantsData || []);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
    setIsLoading(false);
  };

  // Calculate period dates - memoized to prevent recreation
  const getPeriodDates = useCallback(() => {
    const now = new Date();
    switch (selectedPeriod) {
      case 'current_month':
        return { start: startOfMonth(now), end: endOfMonth(now) };
      case 'last_month':
        const lastMonth = subMonths(now, 1);
        return { start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) };
      case 'last_3_months':
        return { start: startOfMonth(subMonths(now, 2)), end: endOfMonth(now) };
      case 'last_6_months':
        return { start: startOfMonth(subMonths(now, 5)), end: endOfMonth(now) };
      case 'custom':
        return { 
          start: customStartDate ? new Date(customStartDate) : startOfMonth(now), 
          end: customEndDate ? new Date(customEndDate) : endOfMonth(now) 
        };
      default:
        return { start: startOfMonth(now), end: endOfMonth(now) };
    }
  }, [selectedPeriod, customStartDate, customEndDate]);

  // Filter data by period - memoized to avoid recreating on every render
  const filterDataByPeriod = useCallback((data, dateField = 'date') => {
    const { start, end } = getPeriodDates(); 
    return data.filter(item => {
      const itemDate = new Date(item[dateField]);
      return itemDate >= start && itemDate <= end;
    });
  }, [getPeriodDates]);

  // Calculate management statistics
  const managementStats = useMemo(() => {
    const managedProperties = properties.filter(p => p.ownership_type === 'managing');
    const periodTransactions = filterDataByPeriod(transactions);
    
    const managementTransactions = periodTransactions.filter(t => 
      t.category === 'management_income' && t.type === 'income'
    );
    
    const actualEarnings = managementTransactions
      .filter(t => t.status === 'completed')
      .reduce((sum, t) => sum + (t.amount || 0), 0);
    
    const expectedEarnings = managementTransactions
      .reduce((sum, t) => sum + (t.amount || 0), 0);
    
    const expenses = periodTransactions
      .filter(t => t.type === 'expense' && t.category === 'management_expense')
      .reduce((sum, t) => sum + (t.amount || 0), 0);

    const independentManagers = managers.filter(m => !m.company_id);
    const companyManagers = managers.filter(m => m.company_id);
    
    const occupiedProperties = managedProperties.filter(p => p.status === 'occupied').length;
    const vacantProperties = managedProperties.filter(p => p.status === 'vacant').length;
    const maintenanceProperties = managedProperties.filter(p => p.status === 'maintenance').length;

    return {
      totalProperties: managedProperties.length,
      actualEarnings,
      expectedEarnings,
      expenses,
      netIncome: actualEarnings - expenses,
      independentManagers: independentManagers.length,
      companyManagers: companyManagers.length,
      totalManagers: managers.length,
      totalCompanies: companies.length,
      occupiedProperties,
      vacantProperties,
      maintenanceProperties,
      occupancyRate: managedProperties.length > 0 ? (occupiedProperties / managedProperties.length) * 100 : 0
    };
  }, [properties, transactions, managers, companies, filterDataByPeriod]);

  // Generate chart data
  const generateChartData = () => {
    const { start, end } = getPeriodDates();
    const months = eachMonthOfInterval({ start, end });
    
    return months.map(month => {
      const monthStart = startOfMonth(month);
      const monthEnd = endOfMonth(month);
      
      const monthTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate >= monthStart && transactionDate <= monthEnd;
      });

      const actualEarnings = monthTransactions
        .filter(t => t.type === 'income' && t.category === 'management_income' && t.status === 'completed')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

      const expectedEarnings = monthTransactions
        .filter(t => t.type === 'income' && t.category === 'management_income')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

      const expenses = monthTransactions
        .filter(t => t.type === 'expense' && t.category === 'management_expense')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

      return {
        month: format(month, 'MMM yyyy'),
        actualEarnings,
        expectedEarnings,
        expenses,
        netIncome: actualEarnings - expenses
      };
    });
  };

  // Manager performance data
  const managerPerformance = useMemo(() => {
    return managers.map(manager => {
      const managedProps = properties.filter(p => p.manager_id === manager.id);
      const company = companies.find(c => c.id === manager.company_id);
      
      const managerTransactions = transactions.filter(t =>
        managedProps.some(p => p.id === t.property_id) && 
        t.category === 'management_income' &&
        t.type === 'income'
      );

      const periodTransactions = filterDataByPeriod(managerTransactions);
      
      const actualEarnings = periodTransactions
        .filter(t => t.status === 'completed')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

      const expectedEarnings = periodTransactions
        .reduce((sum, t) => sum + (t.amount || 0), 0);

      const occupiedProps = managedProps.filter(p => p.status === 'occupied').length;
      
      return {
        ...manager,
        company: company?.company_name || 'Independent',
        managedProperties: managedProps.length,
        occupiedProperties: occupiedProps,
        occupancyRate: managedProps.length > 0 ? (occupiedProps / managedProps.length) * 100 : 0,
        actualEarnings,
        expectedEarnings,
        performance: expectedEarnings > 0 ? (actualEarnings / expectedEarnings) * 100 : 0,
        properties: managedProps
      };
    });
  }, [managers, properties, companies, transactions, filterDataByPeriod]);

  // Property distribution data for pie chart
  const propertyDistributionData = [
    { name: 'Occupied', value: managementStats.occupiedProperties, color: COLORS.occupied },
    { name: 'Vacant', value: managementStats.vacantProperties, color: COLORS.vacant },
    { name: 'Maintenance', value: managementStats.maintenanceProperties, color: COLORS.maintenance }
  ].filter(item => item.value > 0);

  // Manager type distribution data
  const managerTypeData = [
    { name: 'Independent Managers', value: managementStats.independentManagers, color: COLORS.independent },
    { name: 'Company Managers', value: managementStats.companyManagers, color: COLORS.company }
  ].filter(item => item.value > 0);

  const chartData = generateChartData();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
              Management Dashboard
            </h1>
            <p className="text-slate-600 font-medium">
              Comprehensive overview of your property management operations
            </p>
          </div>

          {/* Period Controls */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-500" />
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-44 bg-white">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="current_month">Current Month</SelectItem>
                  <SelectItem value="last_month">Last Month</SelectItem>
                  <SelectItem value="last_3_months">Last 3 Months</SelectItem>
                  <SelectItem value="last_6_months">Last 6 Months</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {selectedPeriod === 'custom' && (
              <div className="flex gap-2 items-center">
                <div className="flex flex-col">
                  <Label className="text-xs text-slate-500 mb-1">From</Label>
                  <Input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="w-32 text-sm"
                  />
                </div>
                <div className="flex flex-col">
                  <Label className="text-xs text-slate-500 mb-1">To</Label>
                  <Input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="w-32 text-sm"
                  />
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                variant={viewType === 'overview' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewType('overview')}
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                Overview
              </Button>
              <Button
                variant={viewType === 'managers' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewType('managers')} // Changed from 'detailed' to 'managers' to match TabsTrigger
              >
                <Eye className="w-4 h-4 mr-2" />
                Detailed
              </Button>
            </div>
          </div>
        </div>

        {/* Period Summary */}
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-600" />
                <span className="font-medium text-slate-700">
                  {selectedPeriod === 'custom' && customStartDate && customEndDate
                    ? `${format(new Date(customStartDate), 'MMM d, yyyy')} - ${format(new Date(customEndDate), 'MMM d, yyyy')}`
                    : selectedPeriod === 'current_month'
                    ? 'Current Month'
                    : selectedPeriod === 'last_month'
                    ? 'Last Month'
                    : selectedPeriod === 'last_3_months'
                    ? 'Last 3 Months'
                    : 'Last 6 Months'
                  }
                </span>
              </div>
              <div className="text-sm text-slate-600">
                All metrics reflect the selected time period
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Properties */}
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0 shadow-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Managed Properties</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-2">{managementStats.totalProperties}</div>
              <div className="flex items-center gap-2 text-sm opacity-90">
                <CheckCircle className="w-4 h-4" />
                {managementStats.occupancyRate.toFixed(1)}% occupied
              </div>
            </CardContent>
          </Card>

          {/* Actual Earnings */}
          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0 shadow-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Actual Earnings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-2">
                {formatCurrency(managementStats.actualEarnings, globalCurrency)}
              </div>
              <div className="flex items-center gap-2 text-sm opacity-90">
                <TrendingUp className="w-4 h-4" />
                vs {formatCurrency(managementStats.expectedEarnings, globalCurrency)} expected
              </div>
            </CardContent>
          </Card>

          {/* Expenses */}
          <Card className="bg-gradient-to-r from-red-500 to-red-600 text-white border-0 shadow-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Management Expenses</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-2">
                {formatCurrency(managementStats.expenses, globalCurrency)}
              </div>
              <div className="flex items-center gap-2 text-sm opacity-90">
                <TrendingDown className="w-4 h-4" />
                Operating costs
              </div>
            </CardContent>
          </Card>

          {/* Net Income */}
          <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0 shadow-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Net Income</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mb-2">
                {formatCurrency(managementStats.netIncome, globalCurrency)}
              </div>
              <div className="flex items-center gap-2 text-sm opacity-90">
                <DollarSign className="w-4 h-4" />
                After expenses
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={viewType} onValueChange={setViewType} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="managers">Manager Performance</TabsTrigger>
            <TabsTrigger value="companies">Companies</TabsTrigger>
            <TabsTrigger value="properties">Property Assignments</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Earnings vs Expenses Chart */}
              <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-blue-600" />
                    Earnings vs Expenses Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip 
                        formatter={(value, name) => [formatCurrency(value, globalCurrency), name]}
                      />
                      <Legend />
                      <Bar dataKey="actualEarnings" name="Actual Earnings" fill={COLORS.actualEarnings} />
                      <Bar dataKey="expectedEarnings" name="Expected Earnings" fill={COLORS.forecastedEarnings} />
                      <Bar dataKey="expenses" name="Expenses" fill={COLORS.expenses} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Property Status Distribution */}
              <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-green-600" />
                    Property Status Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsPieChart>
                      <Pie
                        data={propertyDistributionData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label={({ name, value }) => `${name}: ${value}`}
                      >
                        {propertyDistributionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Net Income Trend */}
              <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-purple-600" />
                    Net Income Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip 
                        formatter={(value) => [formatCurrency(value, globalCurrency), 'Net Income']}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="netIncome" 
                        stroke={COLORS.netIncome} 
                        strokeWidth={3}
                        dot={{ fill: COLORS.netIncome, strokeWidth: 2, r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Manager Performance Tab */}
          <TabsContent value="managers" className="space-y-6">
            <div className="grid gap-6">
              {managerPerformance.map((manager) => (
                <Card key={manager.id} className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl text-white">
                          <UserIcon className="w-6 h-6" />
                        </div>
                        <div>
                          <CardTitle className="text-xl">{manager.name}</CardTitle>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className={`${
                              manager.company === 'Independent' 
                                ? 'bg-amber-100 text-amber-800' 
                                : 'bg-cyan-100 text-cyan-800'
                            }`}>
                              {manager.company}
                            </Badge>
                            {manager.position && (
                              <Badge variant="outline">{manager.position}</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-600">
                          {formatCurrency(manager.actualEarnings, globalCurrency)}
                        </div>
                        <div className="text-sm text-slate-600">
                          {manager.performance.toFixed(1)}% of expected
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      <div className="text-center p-4 bg-slate-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">{manager.managedProperties}</div>
                        <div className="text-sm text-slate-500">Properties Managed</div>
                      </div>
                      <div className="text-center p-4 bg-slate-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">{manager.occupiedProperties}</div>
                        <div className="text-sm text-slate-500">Occupied Units</div>
                      </div>
                      <div className="text-center p-4 bg-slate-50 rounded-lg">
                        <div className="text-2xl font-bold text-purple-600">{manager.occupancyRate.toFixed(1)}%</div>
                        <div className="text-sm text-slate-500">Occupancy Rate</div>
                      </div>
                      <div className="text-center p-4 bg-slate-50 rounded-lg">
                        <div className="text-2xl font-bold text-amber-600">
                          {formatCurrency(manager.expectedEarnings, globalCurrency)}
                        </div>
                        <div className="text-sm text-slate-500">Expected Earnings</div>
                      </div>
                    </div>

                    {/* Managed Properties List */}
                    {manager.properties.length > 0 && (
                      <div className="mt-6">
                        <h4 className="font-semibold text-slate-700 mb-3">Managed Properties</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {manager.properties.map((property) => (
                            <div key={property.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border">
                              <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded-full ${
                                  property.status === 'occupied' ? 'bg-green-500' :
                                  property.status === 'vacant' ? 'bg-amber-500' : 'bg-red-500'
                                }`}></div>
                                <div>
                                  <div className="font-medium text-slate-800">{property.name}</div>
                                  <div className="text-sm text-slate-600">{property.address}</div>
                                </div>
                              </div>
                              <Badge variant="outline" className={`text-xs ${
                                property.status === 'occupied' ? 'bg-green-100 text-green-800' :
                                property.status === 'vacant' ? 'bg-amber-100 text-amber-800' : 
                                'bg-red-100 text-red-800'
                              }`}>
                                {property.status}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Companies Tab */}
          <TabsContent value="companies" className="space-y-6">
            <div className="grid gap-6">
              {companies.map((company) => {
                const companyManagers = managers.filter(m => m.company_id === company.id);
                const companyProperties = properties.filter(p => 
                  companyManagers.some(m => m.id === p.manager_id)
                );
                
                const companyEarnings = companyManagers.reduce((sum, manager) => {
                  const managerPerf = managerPerformance.find(mp => mp.id === manager.id);
                  return sum + (managerPerf?.actualEarnings || 0);
                }, 0);

                return (
                  <Card key={company.id} className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl text-white">
                            <Building className="w-6 h-6" />
                          </div>
                          <div>
                            <CardTitle className="text-xl">{company.company_name}</CardTitle>
                            <div className="flex items-center gap-2 mt-1 text-sm text-slate-600">
                              <Building2 className="w-4 h-4" />
                              {companyProperties.length} properties managed
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-green-600">
                            {formatCurrency(companyEarnings, globalCurrency)}
                          </div>
                          <div className="text-sm text-slate-600">Total earnings</div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div className="text-center p-4 bg-slate-50 rounded-lg">
                          <div className="text-2xl font-bold text-blue-600">{companyManagers.length}</div>
                          <div className="text-sm text-slate-500">Managers</div>
                        </div>
                        <div className="text-center p-4 bg-slate-50 rounded-lg">
                          <div className="text-2xl font-bold text-purple-600">{companyProperties.length}</div>
                          <div className="text-sm text-slate-500">Properties</div>
                        </div>
                        <div className="text-center p-4 bg-slate-50 rounded-lg">
                          <div className="text-2xl font-bold text-green-600">
                            {companyProperties.filter(p => p.status === 'occupied').length}
                          </div>
                          <div className="text-sm text-slate-500">Occupied</div>
                        </div>
                      </div>

                      {/* Company Managers */}
                      <div>
                        <h4 className="font-semibold text-slate-700 mb-3">Company Managers</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {companyManagers.map((manager) => {
                            const managerPerf = managerPerformance.find(mp => mp.id === manager.id);
                            return (
                              <div key={manager.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border">
                                <div className="flex items-center gap-3">
                                  <UserIcon className="w-5 h-5 text-slate-500" />
                                  <div>
                                    <div className="font-medium text-slate-800">{manager.name}</div>
                                    <div className="text-sm text-slate-600">
                                      {managerPerf?.managedProperties || 0} properties
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="font-semibold text-green-600">
                                    {formatCurrency(managerPerf?.actualEarnings || 0, globalCurrency)}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}

              {/* Independent Managers */}
              {managers.filter(m => !m.company_id).length > 0 && (
                <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                  <CardHeader>
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl text-white">
                        <Users className="w-6 h-6" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">Independent Managers</CardTitle>
                        <div className="text-sm text-slate-600">
                          Self-managed properties and individual contractors
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {managers.filter(m => !m.company_id).map((manager) => {
                        const managerPerf = managerPerformance.find(mp => mp.id === manager.id);
                        return (
                          <div key={manager.id} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-200">
                            <div className="flex items-center gap-3">
                              <UserIcon className="w-5 h-5 text-amber-600" />
                              <div>
                                <div className="font-medium text-slate-800">{manager.name}</div>
                                <div className="text-sm text-slate-600">
                                  {managerPerf?.managedProperties || 0} properties
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold text-green-600">
                                {formatCurrency(managerPerf?.actualEarnings || 0, globalCurrency)}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Property Assignments Tab */}
          <TabsContent value="properties" className="space-y-6">
            <div className="grid gap-4">
              {properties.filter(p => p.ownership_type === 'managing').map((property) => {
                const manager = managers.find(m => m.id === property.manager_id);
                const company = companies.find(c => c.id === property.management_company_id);
                const propertyTenants = tenants.filter(t => t.property_id === property.id && t.status === 'active');
                
                return (
                  <Card key={property.id} className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-4">
                          <div className={`w-4 h-4 rounded-full ${
                            property.status === 'occupied' ? 'bg-green-500' :
                            property.status === 'vacant' ? 'bg-amber-500' : 'bg-red-500'
                          }`}></div>
                          <div>
                            <h3 className="text-lg font-semibold text-slate-800">{property.name}</h3>
                            <p className="text-sm text-slate-600 flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {property.address}
                            </p>
                            <div className="flex items-center gap-3 mt-2">
                              <Badge variant="outline">{property.property_type}</Badge>
                              <Badge variant="outline" className={`${
                                property.status === 'occupied' ? 'bg-green-100 text-green-800' :
                                property.status === 'vacant' ? 'bg-amber-100 text-amber-800' : 
                                'bg-red-100 text-red-800'
                              }`}>
                                {property.status}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-green-600">
                            {formatCurrency(property.annual_rent || 0, property.currency || globalCurrency)}
                          </div>
                          <div className="text-xs text-slate-500">annual rent</div>
                        </div>
                      </div>

                      <div className="mt-4 p-4 bg-slate-50 rounded-lg">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <div className="text-sm font-medium text-slate-700">Management Type</div>
                            <div className="text-slate-800 capitalize">
                              {property.management_type?.replace('_', ' ') || 'Not assigned'}
                            </div>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-slate-700">
                              {property.management_type === 'management_company' ? 'Company' : 'Manager'}
                            </div>
                            <div className="text-slate-800">
                              {property.management_type === 'management_company' 
                                ? (company?.company_name || 'Not assigned')
                                : (manager?.name || 'Not assigned')
                              }
                            </div>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-slate-700">Tenants</div>
                            <div className="text-slate-800">
                              {propertyTenants.length} / {property.max_tenants || 1}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
