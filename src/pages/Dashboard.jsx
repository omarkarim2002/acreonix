import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Property } from "@/api/entities";
import { PropertyOwner } from "@/api/entities";
import { Transaction } from "@/api/entities";
import { PropertyShare } from "@/api/entities";
import { ManagementFee } from "@/api/entities";
import { Lease } from "@/api/entities";
import { User } from "@/api/entities";
import { Tenant } from "@/api/entities";
import { MaintenanceRequest } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
    Building2,
    DollarSign,
    TrendingUp,
    AlertTriangle,
    Plus,
    Calendar,
    Receipt,
    Users,
    Filter,
    Globe,
    CheckCircle2,
    Building
} from "lucide-react";
import { format, startOfYear, endOfYear, isBefore, isAfter, subYears, startOfMonth, endOfMonth, addMonths, isWithinInterval, differenceInMonths } from "date-fns";

import InteractiveStatsCard from "../components/dashboard/InteractiveStatsCard";
import PropertyOverview from "../components/dashboard/PropertyOverview";
import RecentTransactions from "../components/dashboard/RecentTransactions";
import OutstandingItems from "../components/dashboard/OutstandingItems";
import PropertyViewModal from "../components/properties/PropertyViewModal";

import { useCurrency } from "@/components/contexts/CurrencyContext";
import { convertCurrency, formatCurrency, CURRENCY_SYMBOLS } from "@/components/utils/currency";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import { useLanguage } from "@/components/contexts/LanguageContext";

const ONE_MONTH_IN_MS = 1000 * 60 * 60 * 24 * 30.44;

export default function Dashboard() {
  const [properties, setProperties] = useState([]);
  const [propertyOwners, setPropertyOwners] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [managementFees, setManagementFees] = useState([]);
  const [leases, setLeases] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedOwner, setSelectedOwner] = useState("all");
  const [selectedProperty, setSelectedProperty] = useState("all");
  const [selectedPeriod, setSelectedPeriod] = useState("year_to_date");
  const [selectedCurrency, setSelectedCurrency] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [viewingProperty, setViewingProperty] = useState(null);
  const [activeTab, setActiveTab] = useState("current");
  const [forecastPeriod, setForecastPeriod] = useState("12");
  const [customForecastEnd, setCustomForecastEnd] = useState("");
  const [tenants, setTenants] = useState([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState([]);
  const [dashboardData, setDashboardData] = useState({
    totalProperties: 0,
    ownedPropertiesCount: 0,
    managedPropertiesCount: 0,
    yearlyExpectedIncome: 0,
    yearlyActualIncome: 0,
    totalExpenses: 0,
    netIncome: 0,
    outstandingAmount: 0,
    managementEarnings: 0,
    filteredProperties: [],
    ownedPropertiesList: [],
    managedPropertiesList: [],
    periodTransactions: [],
    incomeTransactions: [],
    monthsInPeriod: 0
  });
  const [forecastData, setForecastData] = useState({
    totalForecastedIncome: 0,
    totalForecastedExpenses: 0,
    forecastedManagementEarnings: 0,
    forecastedNetIncome: 0,
    activeLeases: 0,
    expiringLeases: 0,
    monthsInForecast: 0,
    activeLeasesList: [],
    expiringLeasesList: []
  });

  const { globalCurrency } = useCurrency();
  const effectiveCurrency = selectedCurrency || globalCurrency;
  const { t } = useLanguage();

  useEffect(() => {
    loadDashboardData();
    
    // Reload data when page becomes visible (e.g., switching tabs)
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        loadDashboardData();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  useEffect(() => {
    setSelectedCurrency("");
  }, [globalCurrency]);

  const calculateMonthlyRecurringAmount = useCallback((amount, frequency, customMonths) => {
    if (!amount) return 0;
    switch (frequency) {
      case 'monthly':
        return amount;
      case 'quarterly':
        return amount / 3;
      case 'bi-annually':
        return amount / 6;
      case 'annually':
        return amount / 12;
      case 'custom':
        return amount / (customMonths || 1);
      default:
        return 0;
    }
  }, []);

  const getPeriodDates = useCallback(() => {
    const now = new Date();
    switch (selectedPeriod) {
      case "current_month":
        return { start: startOfMonth(now), end: endOfMonth(now) };
      case "year_to_date":
        return { start: startOfYear(now), end: now };
      case "last_12_months":
        return { start: subYears(now, 1), end: now };
      case "last_year":
        const lastYearStart = startOfYear(subYears(now, 1));
        return { start: lastYearStart, end: endOfYear(lastYearStart) };
      default:
        return { start: startOfYear(now), end: now };
    }
  }, [selectedPeriod]);

  const convertToSelectedCurrency = useCallback((amount, fromCurrency) => {
    return convertCurrency(amount, fromCurrency, effectiveCurrency);
  }, [effectiveCurrency]);

  const calculateDashboardData = useCallback(() => {
    const { start, end } = getPeriodDates();

    let filteredProperties;
    if (selectedProperty !== 'all') {
        filteredProperties = properties.filter(p => p.id === selectedProperty);
    } else if (selectedOwner !== 'all') {
        filteredProperties = properties.filter(p => p.owner_id === selectedOwner);
    } else {
        filteredProperties = properties;
    }

    const ownedPropertiesList = filteredProperties.filter(p => p.ownership_type === 'owned');
    const managedPropertiesList = filteredProperties.filter(p => p.ownership_type === 'managing');

    const filteredPropertyIds = filteredProperties.map(p => p.id);

    const periodTransactions = transactions.filter(t => {
      const transDate = new Date(t.date);
      const inDateRange = !isBefore(transDate, start) && !isAfter(transDate, end);
      return inDateRange && filteredPropertyIds.includes(t.property_id);
    });

    const monthsInPeriod = Math.max(1, (end.getTime() - start.getTime()) / ONE_MONTH_IN_MS);

    const financialProperties = filteredProperties.filter(p => p.ownership_type === 'owned' || p.include_in_dashboard);
    const periodExpectedIncome = financialProperties.reduce((sum, p) => {
      const annualRent = (p.rent_period === 'yearly' ? (p.annual_rent || 0) : (p.annual_rent || 0));
      const rentInSelectedCurrency = convertToSelectedCurrency(annualRent, p.currency);
      return sum + (rentInSelectedCurrency / 12 * monthsInPeriod);
    }, 0);

    const financialPropertyIds = financialProperties.map(p => p.id);
    const financialTransactions = periodTransactions.filter(t => financialPropertyIds.includes(t.property_id));

    const periodActualIncome = financialTransactions
      .filter(t => t.type === 'income' && t.category !== 'management_income' && t.status === 'completed')
      .reduce((sum, t) => {
        const amountInSelectedCurrency = convertToSelectedCurrency(t.amount, t.currency);
        return sum + amountInSelectedCurrency;
      }, 0);

    const totalExpenses = financialTransactions
      .filter(t => t.type === 'expense' && t.status === 'completed')
      .reduce((sum, t) => {
        const amountInSelectedCurrency = convertToSelectedCurrency(t.amount, t.currency);
        return sum + amountInSelectedCurrency;
      }, 0);

    const managementEarnings = periodTransactions
      .filter(t => t.type === 'income' && t.category === 'management_income' && t.status === 'completed')
      .reduce((sum, t) => {
        const amountInSelectedCurrency = convertToSelectedCurrency(t.amount, t.currency);
        return sum + amountInSelectedCurrency;
      }, 0);

    setDashboardData({
      totalProperties: filteredProperties.length,
      ownedPropertiesCount: ownedPropertiesList.length,
      managedPropertiesCount: managedPropertiesList.length,
      yearlyExpectedIncome: periodExpectedIncome,
      yearlyActualIncome: periodActualIncome,
      totalExpenses,
      netIncome: periodActualIncome - totalExpenses,
      outstandingAmount: Math.max(0, periodExpectedIncome - periodActualIncome),
      managementEarnings,
      filteredProperties,
      ownedPropertiesList,
      managedPropertiesList,
      periodTransactions,
      incomeTransactions: financialTransactions.filter(t => t.type === 'income'),
      monthsInPeriod
    });
  }, [getPeriodDates, selectedOwner, selectedProperty, properties, transactions, convertToSelectedCurrency]);

  const calculateForecastData = useCallback(() => {
    const now = new Date();
    let forecastEndDate;

    if (forecastPeriod === "custom" && customForecastEnd) {
      forecastEndDate = new Date(customForecastEnd);
    } else {
      forecastEndDate = addMonths(now, parseInt(forecastPeriod, 10));
    }

    if (isBefore(forecastEndDate, now)) {
        forecastEndDate = addMonths(now, 1);
    }

    const monthsInForecast = Math.max(0, differenceInMonths(forecastEndDate, now));

    let filteredProperties;
    if (selectedProperty !== 'all') {
        filteredProperties = properties.filter(p => p.id === selectedProperty);
    } else if (selectedOwner !== 'all') {
        filteredProperties = properties.filter(p => p.owner_id === selectedOwner);
    } else {
        filteredProperties = properties;
    }

    const filteredPropertyIds = filteredProperties.map(p => p.id);

    const activeLeases = leases.filter(l => {
      if (!filteredPropertyIds.includes(l.property_id)) return false;
      if (l.status !== 'active') return false;
      
      const leaseEndDate = new Date(l.lease_end_date);
      const leaseStartDate = new Date(l.lease_start_date);
      
      return !isBefore(leaseEndDate, now) && !isAfter(leaseStartDate, now);
    });

    let totalForecastedIncome = 0;
    activeLeases.forEach(lease => {
      const leaseEndDate = new Date(lease.lease_end_date);
      const effectiveEndDate = isBefore(leaseEndDate, forecastEndDate) ? leaseEndDate : forecastEndDate;
      const monthsActive = Math.max(0, differenceInMonths(effectiveEndDate, now));

      let monthlyRent = 0;
      if (lease.rent_frequency === 'monthly') {
        monthlyRent = lease.rent_amount || 0;
      } else if (lease.rent_frequency === 'quarterly') {
        monthlyRent = (lease.rent_amount || 0) / 3;
      } else if (lease.rent_frequency === 'bi-annually') {
        monthlyRent = (lease.rent_amount || 0) / 6;
      } else if (lease.rent_frequency === 'annually') {
        monthlyRent = (lease.rent_amount || 0) / 12;
      }

      const rentInSelectedCurrency = convertToSelectedCurrency(monthlyRent, lease.currency || 'USD');
      totalForecastedIncome += rentInSelectedCurrency * monthsActive;
    });

    let totalForecastedExpenses = 0;
    filteredProperties.forEach(property => {
      if (property.service_charge_amount > 0) {
        const monthlyServiceCharge = calculateMonthlyRecurringAmount(
          property.service_charge_amount,
          property.service_charge_frequency,
          property.service_charge_custom_months
        );
        const serviceChargeInSelectedCurrency = convertToSelectedCurrency(monthlyServiceCharge, property.currency || 'USD');
        totalForecastedExpenses += serviceChargeInSelectedCurrency * monthsInForecast;
      }

      if (property.ground_rent_amount > 0) {
        const monthlyGroundRent = calculateMonthlyRecurringAmount(
          property.ground_rent_amount,
          property.ground_rent_frequency,
          property.ground_rent_custom_months
        );
        const groundRentInSelectedCurrency = convertToSelectedCurrency(monthlyGroundRent, property.currency || 'USD');
        totalForecastedExpenses += groundRentInSelectedCurrency * monthsInForecast;
      }
    });

    let forecastedManagementEarnings = 0;
    const managedProperties = filteredProperties.filter(p => p.ownership_type === 'managing');
    managedProperties.forEach(property => {
      const propertyLeases = activeLeases.filter(l => l.property_id === property.id);
      const managementFee = managementFees.find(f => f.property_id === property.id);

      if (propertyLeases.length > 0 && managementFee) {
        propertyLeases.forEach(lease => {
          const leaseEndDate = new Date(lease.lease_end_date);
          const effectiveEndDate = isBefore(leaseEndDate, forecastEndDate) ? leaseEndDate : forecastEndDate;
          const monthsActive = Math.max(0, differenceInMonths(effectiveEndDate, now));

          let monthlyRent = 0;
          if (lease.rent_frequency === 'monthly') {
            monthlyRent = lease.rent_amount || 0;
          } else if (lease.rent_frequency === 'quarterly') {
            monthlyRent = (lease.rent_amount || 0) / 3;
          } else if (lease.rent_frequency === 'bi-annually') {
            monthlyRent = (lease.rent_amount || 0) / 6;
          } else if (lease.rent_frequency === 'annually') {
            monthlyRent = (lease.rent_amount || 0) / 12;
          }

          let monthlyManagementFee = 0;
          if (managementFee.fee_type === 'percentage') {
            monthlyManagementFee = monthlyRent * (managementFee.fee_percentage / 100);
          } else if (managementFee.fee_type === 'fixed') {
            monthlyManagementFee = managementFee.fixed_amount || 0;
          }

          const managementFeeInSelectedCurrency = convertToSelectedCurrency(monthlyManagementFee, lease.currency || 'USD');
          forecastedManagementEarnings += managementFeeInSelectedCurrency * monthsActive;
        });
      }
    });

    const expiringLeasesList = activeLeases.filter(lease => {
      const leaseEndDate = new Date(lease.lease_end_date);
      return isAfter(leaseEndDate, now) && !isAfter(leaseEndDate, forecastEndDate);
    });

    setForecastData({
      totalForecastedIncome,
      totalForecastedExpenses,
      forecastedManagementEarnings,
      forecastedNetIncome: totalForecastedIncome - totalForecastedExpenses,
      activeLeases: activeLeases.length,
      expiringLeases: expiringLeasesList.length,
      monthsInForecast,
      activeLeasesList: activeLeases,
      expiringLeasesList: expiringLeasesList,
    });
  }, [forecastPeriod, customForecastEnd, selectedOwner, selectedProperty, properties, leases, managementFees, calculateMonthlyRecurringAmount, convertToSelectedCurrency]);

  useEffect(() => {
    if (!isLoading) {
      calculateDashboardData();
      calculateForecastData();
    }
  }, [isLoading, calculateDashboardData, calculateForecastData]);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const userEmail = user.email;

      const [allProperties, allOwners, allTransactions, allFees, allShares, allLeases, allTenants, allMaintenanceRequests] = await Promise.all([
        Property.list('-created_date'),
        PropertyOwner.list('-created_date'),
        Transaction.list('-date'),
        ManagementFee.list(),
        PropertyShare.list(),
        Lease.list('-created_date'),
        Tenant.list ? Tenant.list() : Promise.resolve([]),
        MaintenanceRequest.list ? MaintenanceRequest.list() : Promise.resolve([])
      ]);

      const ownProperties = allProperties.filter(p => p && p.created_by_user === userEmail);
      const acceptedShares = allShares.filter(s => s && s.shared_with_email === userEmail && s.status === 'accepted');
      const sharedPropertyIds = acceptedShares.map(s => s.property_id);
      const sharedProperties = allProperties.filter(p => p && sharedPropertyIds.includes(p.id));

      const dashboardSharedPropertyIds = acceptedShares
        .filter(s => s.include_in_dashboard)
        .map(s => s.property_id);
      const dashboardSharedProperties = allProperties.filter(p => p && dashboardSharedPropertyIds.includes(p.id));

      const userVisibleProperties = [...ownProperties, ...dashboardSharedProperties].filter((p, index, arr) =>
        p && arr.findIndex(prop => prop && prop.id === p.id) === index
      );

      const ownPropertyIds = ownProperties.map(p => p.id);

      const userTransactions = allTransactions.filter(t => {
        if (ownPropertyIds.includes(t.property_id) && t.created_by_user === userEmail) {
          return true;
        }

        const share = acceptedShares.find(s => s.property_id === t.property_id);
        if (share) {
          if (share.share_past_transactions) {
            return true;
          }
          return t.created_date && share.updated_date && new Date(t.created_date) > new Date(share.updated_date);
        }

        return false;
      });

      const userVisiblePropertyIds = userVisibleProperties.map(p => p.id);

      const userManagementFees = allFees.filter(f =>
        userVisiblePropertyIds.includes(f.property_id)
      );

      const userOwners = allOwners.filter(owner => owner.created_by_user === userEmail);

      const userLeases = allLeases.filter(l =>
        l && userVisiblePropertyIds.includes(l.property_id)
      );

      const userTenants = allTenants.filter(t => userVisiblePropertyIds.includes(t.property_id));
      const userMaintenanceRequests = allMaintenanceRequests.filter(m => userVisiblePropertyIds.includes(m.property_id));

      setProperties(userVisibleProperties);
      setPropertyOwners(userOwners);
      setTransactions(userTransactions);
      setManagementFees(userManagementFees);
      setLeases(userLeases);
      setTenants(userTenants);
      setMaintenanceRequests(userMaintenanceRequests);

    } catch (error) {
      console.error("Error loading dashboard data:", error);
      setProperties([]);
      setPropertyOwners([]);
      setTransactions([]);
      setManagementFees([]);
      setLeases([]);
      setTenants([]);
      setMaintenanceRequests([]);
    }
    setIsLoading(false);
  };

  const getOwnerName = (ownerId) => {
    const owner = propertyOwners.find(o => o.id === ownerId);
    return owner?.name || 'Unknown Owner';
  };
  
  const getPortfolioTitle = () => {
    if (selectedProperty !== "all") {
        const prop = properties.find(p => p.id === selectedProperty);
        return prop ? ` ${prop.name}` : 'Selected Property';
    }
    if (selectedOwner !== "all") {
        return `${getOwnerName(selectedOwner)}'s Portfolio`;
    }
    return 'Your Portfolio';
  };

  const handleEditProperty = (property) => {
    setViewingProperty(null);
    console.log("Edit requested for property:", property.name);
    alert('Edit functionality not implemented yet');
  };

  const getPeriodLabel = (period) => {
    switch (period) {
      case "current_month": return "Current Month";
      case "year_to_date": return "Year to Date";
      case "last_12_months": return "Last 12 Months";
      case "last_year": return "Last Year";
      default: return "Selected Period";
    }
  };

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
              {t('acreonixDashboard')}
            </h1>
            <p className="text-slate-600 font-medium">
              {format(new Date(), 'MMMM yyyy')} • {getPortfolioTitle()}
            </p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-slate-500" />
              <Select
                value={selectedCurrency || globalCurrency}
                onValueChange={(value) => setSelectedCurrency(value === globalCurrency ? "" : value)}
              >
                <SelectTrigger className="w-32 bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">
                    <div className="flex items-center gap-2">
                      <CurrencyIcon currency="USD" className="w-4 h-4" />
                      <span>USD</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="GBP">
                    <div className="flex items-center gap-2">
                      <CurrencyIcon currency="GBP" className="w-4 h-4" />
                      <span>GBP</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="EUR">
                    <div className="flex items-center gap-2">
                      <CurrencyIcon currency="EUR" className="w-4 h-4" />
                      <span>EUR</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="AED">
                    <div className="flex items-center gap-2">
                      <CurrencyIcon currency="AED" className="w-4 h-4" />
                      <span>AED</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            {activeTab === 'current' && (
                <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-500" />
                    <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                        <SelectTrigger className="w-48 bg-white">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="current_month">{t('currentMonth')}</SelectItem>
                            <SelectItem value="year_to_date">{t('yearToDate')}</SelectItem>
                            <SelectItem value="last_12_months">{t('last12Months')}</SelectItem>
                            <SelectItem value="last_year">{t('lastYear')}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            )}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-500" />
              <Select value={selectedOwner} onValueChange={setSelectedOwner} disabled={selectedProperty !== 'all'}>
                <SelectTrigger className="w-48 bg-white">
                  <SelectValue placeholder={t('selectOwner')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('allOwners')}</SelectItem>
                  {propertyOwners.map(owner => (
                    <SelectItem key={owner.id} value={owner.id}>
                      {owner.name}'s Portfolio
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-slate-500" />
                <Select value={selectedProperty} onValueChange={setSelectedProperty}>
                    <SelectTrigger className="w-48 bg-white">
                        <SelectValue placeholder={t('selectProperty')} />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">{t('allProperties')}</SelectItem>
                        {properties.map(prop => (
                            <SelectItem key={prop.id} value={prop.id}>
                                {prop.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <Link to={createPageUrl("Transactions")}>
              <Button variant="outline" className="bg-white border-slate-200 hover:bg-slate-50">
                <Receipt className="w-4 h-4 mr-2" />
                {t('addTransaction')}
              </Button>
            </Link>
            <Link to={createPageUrl("Properties")}>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-lg">
                <Plus className="w-4 h-4 mr-2" />
                {t('addProperty')}
              </Button>
            </Link>
          </div>
        </div>

        {/* Period Information Banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-sm font-semibold text-blue-800">
                📊 All metrics calculated for {getPeriodLabel(selectedPeriod)}
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Period: {format(getPeriodDates().start, 'MMM d, yyyy')} to {format(getPeriodDates().end, 'MMM d, yyyy')} • 
                Change the time filter above to view different periods
              </p>
            </div>
          </div>
        </div>

        {/* Current vs Forecasted Tabs */}
        <div className="border-b border-slate-200">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('current')}
              className={`py-3 px-1 border-b-2 font-medium transition-all ${
                activeTab === 'current'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Current Performance
            </button>
            <button
              onClick={() => setActiveTab('forecasted')}
              className={`py-3 px-1 border-b-2 font-medium transition-all ${
                activeTab === 'forecasted'
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Forecasted Performance
            </button>
          </div>
        </div>

        {/* Current Performance Tab */}
        {activeTab === 'current' && (
          <>
            {/* Current Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
              <InteractiveStatsCard
                title={t('totalProperties')}
                value={dashboardData.totalProperties}
                icon={Building2}
                gradient="from-blue-500 to-blue-600"
                trend={`${dashboardData.ownedPropertiesCount} owned, ${dashboardData.managedPropertiesCount} managed`}
                type="properties"
                data={{
                  properties: dashboardData.filteredProperties || [],
                  owners: propertyOwners
                }}
                originalCurrency={effectiveCurrency}
                selectedPeriod={selectedPeriod}
                periodDates={getPeriodDates()}
              />
              <InteractiveStatsCard
                title={t('expectedIncome')}
                value={formatCurrency(dashboardData.yearlyExpectedIncome || 0, effectiveCurrency)}
                icon={Calendar}
                gradient="from-purple-500 to-purple-600"
                trend={`${formatCurrency((dashboardData.yearlyExpectedIncome || 0) / 12, effectiveCurrency)} per month`}
                type="expected_income"
                data={{
                  properties: dashboardData.ownedPropertiesList || [],
                  monthsInPeriod: dashboardData.monthsInPeriod || 0
                }}
                originalCurrency={effectiveCurrency}
                selectedPeriod={selectedPeriod}
                periodDates={getPeriodDates()}
              />
              <InteractiveStatsCard
                title={t('actualIncome')}
                value={formatCurrency(dashboardData.yearlyActualIncome || 0, effectiveCurrency)}
                icon={DollarSign}
                gradient="from-green-500 to-green-600"
                trend={`${(((dashboardData.yearlyActualIncome || 0) / Math.max(dashboardData.yearlyExpectedIncome || 1, 1)) * 100).toFixed(0)}% of expected`}
                type="actual_income"
                data={{
                  incomeTransactions: dashboardData.incomeTransactions || [],
                  properties: properties
                }}
                originalCurrency={effectiveCurrency}
                selectedPeriod={selectedPeriod}
                periodDates={getPeriodDates()}
              />
              <InteractiveStatsCard
                title="Management Income"
                value={formatCurrency(dashboardData.managementEarnings || 0, effectiveCurrency)}
                icon={TrendingUp}
                gradient="from-amber-500 to-amber-600"
                trend={`${formatCurrency((dashboardData.managementEarnings || 0) / 12, effectiveCurrency)} per month`}
                type="management_fees"
                data={{
                  properties: dashboardData.managedPropertiesList || [],
                  managementFees,
                  monthsInPeriod: dashboardData.monthsInPeriod || 0
                }}
                originalCurrency={effectiveCurrency}
                selectedPeriod={selectedPeriod}
                periodDates={getPeriodDates()}
              />
              <InteractiveStatsCard
                title={t('totalExpenses')}
                value={formatCurrency(dashboardData.totalExpenses || 0, effectiveCurrency)}
                icon={Receipt}
                gradient="from-red-500 to-red-600"
                trend={`${formatCurrency((dashboardData.totalExpenses || 0) / 12, effectiveCurrency)} per month`}
                type="expenses"
                data={{
                  expenseTransactions: dashboardData.periodTransactions?.filter(t => t.type === 'expense') || [],
                  properties: properties
                }}
                originalCurrency={effectiveCurrency}
                selectedPeriod={selectedPeriod}
                periodDates={getPeriodDates()}
              />
              <InteractiveStatsCard
                title={t('outstanding')}
                value={formatCurrency(dashboardData.outstandingAmount || 0, effectiveCurrency, { maximumFractionDigits: 0 })}
                icon={AlertTriangle}
                gradient="from-orange-500 to-orange-600"
                trend={`${properties.filter(p => p.status === 'occupied' && p.ownership_type === 'owned').length} occupied properties`}
                type="outstanding"
                data={{
                  properties: dashboardData.ownedPropertiesList || [],
                  incomeTransactions: dashboardData.incomeTransactions || [],
                  expectedIncome: dashboardData.yearlyExpectedIncome || 0,
                  actualIncome: dashboardData.yearlyActualIncome || 0,
                  monthsInPeriod: dashboardData.monthsInPeriod || 0
                }}
                originalCurrency={effectiveCurrency}
                selectedPeriod={selectedPeriod}
                periodDates={getPeriodDates()}
              />
            </div>

            {/* Current Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <PropertyOverview 
                  properties={properties}
                  globalCurrency={globalCurrency}
                  propertyOwners={propertyOwners}
                  isLoading={isLoading}
                  onPropertyClick={setViewingProperty}
                />
                <RecentTransactions 
                  transactions={transactions}
                  properties={properties}
                  globalCurrency={globalCurrency}
                  isLoading={isLoading}
                  currency={effectiveCurrency}
                  formatCurrency={formatCurrency}
                  convertCurrency={convertToSelectedCurrency}
                />
              </div>

              <div className="space-y-6">
                <OutstandingItems 
                  properties={properties}
                  tenants={tenants}
                  maintenanceRequests={maintenanceRequests}
                  transactions={transactions}
                  isLoading={isLoading}
                  currency={effectiveCurrency}
                />
              </div>
            </div>
          </>
        )}

        {/* Forecasted Performance Tab */}
        {activeTab === 'forecasted' && (
          <>
            {/* Forecast Controls */}
            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-800">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  Forecast Period Selection
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-500" />
                    <Select value={forecastPeriod} onValueChange={setForecastPeriod}>
                      <SelectTrigger className="w-48 bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3">Next 3 Months</SelectItem>
                        <SelectItem value="6">Next 6 Months</SelectItem>
                        <SelectItem value="12">Next 12 Months</SelectItem>
                        <SelectItem value="24">Next 24 Months</SelectItem>
                        <SelectItem value="custom">Custom Period</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {forecastPeriod === "custom" && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-slate-600">End Date:</span>
                      <Input
                        type="date"
                        value={customForecastEnd}
                        onChange={(e) => setCustomForecastEnd(e.target.value)}
                        className="w-48"
                        min={format(addMonths(new Date(), 1), 'yyyy-MM-dd')}
                      />
                    </div>
                  )}
                </div>
                <p className="text-sm text-slate-500 mt-2">
                  Forecasts are based on active leases and recurring expenses
                </p>
              </CardContent>
            </Card>

            {/* Forecasted Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
              <InteractiveStatsCard
                title="Forecasted Income"
                value={formatCurrency(forecastData.totalForecastedIncome || 0, effectiveCurrency)}
                icon={DollarSign}
                gradient="from-green-500 to-green-600"
                trend={`${formatCurrency((forecastData.totalForecastedIncome || 0) / Math.max(forecastData.monthsInForecast, 1), effectiveCurrency)} per month`}
                type="forecasted_income"
                data={{
                  leases: forecastData.activeLeasesList,
                  monthsInForecast: forecastData.monthsInForecast,
                  properties,
                  forecastEndDate: forecastPeriod === "custom" && customForecastEnd ? new Date(customForecastEnd) : addMonths(new Date(), parseInt(forecastPeriod, 10))
                }}
                originalCurrency={effectiveCurrency}
              />
              <InteractiveStatsCard
                title="Forecasted Expenses"
                value={formatCurrency(forecastData.totalForecastedExpenses || 0, effectiveCurrency)}
                icon={Receipt}
                gradient="from-red-500 to-red-600"
                trend={`${formatCurrency((forecastData.totalForecastedExpenses || 0) / Math.max(forecastData.monthsInForecast, 1), effectiveCurrency)} per month`}
                type="forecasted_expenses"
                data={{
                  properties: dashboardData.filteredProperties,
                  monthsInForecast: forecastData.monthsInForecast
                }}
                originalCurrency={effectiveCurrency}
              />
              <InteractiveStatsCard
                title="Forecasted Net Income"
                value={formatCurrency(forecastData.forecastedNetIncome || 0, effectiveCurrency)}
                icon={TrendingUp}
                gradient="from-blue-500 to-blue-600"
                trend={`${formatCurrency((forecastData.forecastedNetIncome || 0) / Math.max(forecastData.monthsInForecast, 1), effectiveCurrency)} per month`}
                type="forecasted_net"
                data={{
                  income: forecastData.totalForecastedIncome,
                  expenses: forecastData.totalForecastedExpenses,
                  monthsInForecast: forecastData.monthsInForecast
                }}
                originalCurrency={effectiveCurrency}
              />
              <InteractiveStatsCard
                title="Forecasted Management Earnings"
                value={formatCurrency(forecastData.forecastedManagementEarnings || 0, effectiveCurrency)}
                icon={TrendingUp}
                gradient="from-amber-500 to-amber-600"
                trend={`${formatCurrency((forecastData.forecastedManagementEarnings || 0) / Math.max(forecastData.monthsInForecast, 1), effectiveCurrency)} per month`}
                type="forecasted_management"
                data={{
                  managedProperties: dashboardData.managedPropertiesList,
                  leases: forecastData.activeLeasesList,
                  managementFees,
                  monthsInForecast: forecastData.monthsInForecast,
                  forecastEndDate: forecastPeriod === "custom" && customForecastEnd ? new Date(customForecastEnd) : addMonths(new Date(), parseInt(forecastPeriod, 10))
                }}
                originalCurrency={effectiveCurrency}
              />
              <InteractiveStatsCard
                title="Active Leases"
                value={forecastData.activeLeases}
                icon={Users}
                gradient="from-purple-500 to-purple-600"
                trend={`${forecastData.expiringLeases} expiring soon`}
                type="active_leases"
                data={{
                  leases: forecastData.activeLeasesList,
                  expiringLeases: forecastData.expiringLeasesList,
                  properties,
                  tenants,
                  forecastEndDate: forecastPeriod === "custom" && customForecastEnd ? new Date(customForecastEnd) : addMonths(new Date(), parseInt(forecastPeriod, 10))
                }}
                originalCurrency={effectiveCurrency}
              />
              <InteractiveStatsCard
                title="Forecast Period"
                value={`${forecastData.monthsInForecast} months`}
                icon={Calendar}
                gradient="from-indigo-500 to-indigo-600"
                trend={`Until ${format(
                  forecastPeriod === "custom" && customForecastEnd
                    ? new Date(customForecastEnd)
                    : addMonths(new Date(), parseInt(forecastPeriod, 10)),
                  'MMM yyyy'
                )}`}
                type="forecast_period"
                data={{
                  startDate: new Date(),
                  endDate: forecastPeriod === "custom" && customForecastEnd ? new Date(customForecastEnd) : addMonths(new Date(), parseInt(forecastPeriod, 10)),
                  monthsInForecast: forecastData.monthsInForecast
                }}
                originalCurrency={effectiveCurrency}
              />
            </div>

            {/* Forecasted Content */}
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-800">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                      Forecast Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h4 className="font-semibold text-slate-700">Income Forecast</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Rental Income:</span>
                            <span className="font-medium">{formatCurrency(forecastData.totalForecastedIncome, effectiveCurrency)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Management Fees:</span>
                            <span className="font-medium">{formatCurrency(forecastData.forecastedManagementEarnings, effectiveCurrency)}</span>
                          </div>
                          <div className="flex justify-between border-t pt-2">
                            <span className="font-semibold">Total Income:</span>
                            <span className="font-bold text-green-600">
                              {formatCurrency(forecastData.totalForecastedIncome + forecastData.forecastedManagementEarnings, effectiveCurrency)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="font-semibold text-slate-700">Expense Forecast</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Recurring Expenses:</span>
                            <span className="font-medium">{formatCurrency(forecastData.totalForecastedExpenses, effectiveCurrency)}</span>
                          </div>
                          <div className="flex justify-between border-t pt-2">
                            <span className="font-semibold">Total Expenses:</span>
                            <span className="font-bold text-red-600">
                              {formatCurrency(forecastData.totalForecastedExpenses, effectiveCurrency)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-slate-800">Projected Net Income:</span>
                        <span className={`text-2xl font-bold ${
                          forecastData.forecastedNetIncome >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {formatCurrency(forecastData.forecastedNetIncome, effectiveCurrency)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-800">
                      <AlertTriangle className="w-5 h-5 text-amber-600" />
                      Upcoming Lease Expirations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {forecastData.expiringLeases > 0 ? (
                      <div className="text-center p-4 bg-amber-50 border border-amber-200 rounded-lg">
                          <div className="text-2xl font-bold text-amber-800 mb-1">
                            {forecastData.expiringLeases}
                          </div>
                          <div className="text-sm text-amber-700">
                            {forecastData.expiringLeases === 1 ? 'lease expiring' : 'leases expiring'}
                          </div>
                        </div>
                    ) : (
                      <div className="text-center py-6 text-slate-500">
                        <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-green-500" />
                        <p className="font-medium">No lease expirations</p>
                        <p className="text-sm">All leases are secure for this period</p>
                      </div>
                    )}
                    <p className="text-xs text-slate-500 text-center mt-2">
                      Plan for renewals or new tenants
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-800">
                      <Building2 className="w-5 h-5 text-slate-600" />
                      Forecast Assumptions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        <span>Active leases continue as planned</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        <span>Recurring expenses continue unchanged</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        <span>Management fees based on current rates</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-500" />
                        <span>No unexpected maintenance costs included</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        )}

        {/* Property View Modal */}
        {viewingProperty && (
          <PropertyViewModal
            property={viewingProperty}
            onClose={() => setViewingProperty(null)}
            onEdit={handleEditProperty}
          />
        )}
      </div>
    </div>
  );
}