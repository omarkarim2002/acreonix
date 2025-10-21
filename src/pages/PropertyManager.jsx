
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '@/api/entities';
import { Property } from '@/api/entities';
import { Transaction } from '@/api/entities';
import { Tenant } from '@/api/entities';
import { MaintenanceRequest } from '@/api/entities';
import { PropertyOwner } from '@/api/entities'; // Added import
import { Skeleton } from '@/components/ui/skeleton';
import InteractiveStatsCard from '../components/dashboard/InteractiveStatsCard';
import PropertyOverview from '../components/dashboard/PropertyOverview';
import RecentTransactions from '../components/dashboard/RecentTransactions';
import OutstandingItems from '../components/dashboard/OutstandingItems';
import { useCurrency } from '@/components/contexts/CurrencyContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DollarSign, Home, TrendingUp, Users as UsersIcon, Briefcase } from 'lucide-react';
import { SaleProperty } from '@/api/entities';
import { SaleOffer } from '@/api/entities';
import SalesStatsCards from '../components/sales-dashboard/SalesStatsCards';
import MySalesProperties from '../components/sales-dashboard/MySalesProperties';
import RecentSalesActivity from '../components/sales-dashboard/RecentSalesActivity';
import SalesPipelineChart from '../components/sales-dashboard/SalesPipelineChart';
import { formatCurrency } from '@/components/utils/currency';

export default function PropertyManagerDashboard() {
  const { globalCurrency } = useCurrency();
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Rental State (now global)
  const [managedProperties, setManagedProperties] = useState([]);
  const [propertyOwners, setPropertyOwners] = useState([]); // Added state for owners
  const [transactions, setTransactions] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState([]);

  // Sales State (now global)
  const [salesProperties, setSalesProperties] = useState([]);
  const [salesTransactions, setSalesTransactions] = useState([]);
  const [salesOffers, setSalesOffers] = useState([]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Load all rental data
      const [propertiesData, ownersData, rentalTransactionsData, tenantsData, maintenanceData] = await Promise.all([
        Property.list(),
        PropertyOwner.list(), // Fetch owners
        Transaction.filter({ transaction_context: 'rental' }),
        Tenant.list(),
        MaintenanceRequest.list(),
      ]);
      setManagedProperties(propertiesData || []);
      setPropertyOwners(ownersData || []); // Set owners state
      setTransactions(rentalTransactionsData || []);
      setTenants(tenantsData || []);
      setMaintenanceRequests(maintenanceData || []);

      // Load all sales data
      const [allSaleProperties, allSaleTransactions, allSaleOffers] = await Promise.all([
          SaleProperty.list(),
          Transaction.filter({ transaction_context: 'sale' }),
          SaleOffer.list()
      ]);
      setSalesProperties(allSaleProperties || []);
      setSalesTransactions(allSaleTransactions || []);
      setSalesOffers(allSaleOffers || []);

    } catch (error) {
      console.error("Error loading dashboard data:", error);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const fetchUserAndData = async () => {
      try {
        const user = await User.me();
        setCurrentUser(user);
      } catch (e) {
        console.error("User not logged in, but dashboard is public.", e);
      }
      // Always load data regardless of user status
      loadData();
    };
    fetchUserAndData();
  }, [loadData]);

  const totalRentCollected = transactions
    .filter(t => t.type === 'income' && t.category === 'rent_received' && t.status === 'completed')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const outstandingRent = transactions
    .filter(t => t.type === 'income' && t.category === 'rent_expected' && t.status === 'due')
    .reduce((acc, t) => acc + t.amount, 0);

  const occupancyRate = managedProperties.length > 0
    ? (managedProperties.filter(p => p.status === 'occupied').length / managedProperties.length) * 100
    : 0;

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 space-y-8">
        <Skeleton className="h-10 w-1/4" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="lg:col-span-2 h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 bg-slate-50 min-h-screen">
      <h1 className="text-3xl font-bold text-slate-800 mb-6">Company Dashboard</h1>
      
      <Tabs defaultValue={'rental'}>
        <TabsList>
            <TabsTrigger value="rental">Rental Dashboard</TabsTrigger>
            <TabsTrigger value="sales">Sales Dashboard</TabsTrigger>
        </TabsList>
        
        <TabsContent value="rental" className="mt-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
                <InteractiveStatsCard title="Total Rent Collected" value={formatCurrency(totalRentCollected, globalCurrency)} icon={DollarSign} />
                <InteractiveStatsCard title="Total Expenses" value={formatCurrency(totalExpenses, globalCurrency)} icon={TrendingUp} trend="down" />
                <InteractiveStatsCard title="Occupancy Rate" value={`${occupancyRate.toFixed(1)}%`} icon={Home} />
                <InteractiveStatsCard title="Active Tenants" value={tenants.filter(t => t.status === 'active').length} icon={UsersIcon} />
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <PropertyOverview properties={managedProperties} propertyOwners={propertyOwners} />
                </div>
                <div>
                    <RecentTransactions transactions={transactions.slice(0, 10)} properties={managedProperties} />
                </div>
            </div>
            <div className="mt-6">
                <OutstandingItems
                    properties={managedProperties}
                    tenants={tenants}
                    transactions={transactions}
                    maintenanceRequests={maintenanceRequests}
                    currency={globalCurrency}
                />
            </div>
        </TabsContent>
        
        <TabsContent value="sales" className="mt-6">
            <div className="space-y-6">
                <SalesStatsCards 
                    properties={salesProperties}
                    transactions={salesTransactions}
                    formatCurrency={(value) => formatCurrency(value, globalCurrency)}
                />
                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <MySalesProperties properties={salesProperties} />
                    </div>
                    <div>
                        <RecentSalesActivity 
                            offers={salesOffers} 
                            transactions={salesTransactions}
                            formatCurrency={(value) => formatCurrency(value, globalCurrency)}
                        />
                    </div>
                </div>
                <div>
                    <SalesPipelineChart properties={salesProperties} />
                </div>
            </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
