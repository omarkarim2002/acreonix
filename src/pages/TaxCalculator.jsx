
import React, { useState, useEffect } from 'react';
import { Transaction } from '@/api/entities';
import { Property } from '@/api/entities';
import { PropertyOwner } from "@/api/entities";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Calculator, Filter, TrendingUp, TrendingDown, DollarSign, Percent, Globe, BookOpen } from 'lucide-react';
import TaxSummaryCard from '../components/tax/TaxSummaryCard';
import CountryTaxRates from '../components/tax/CountryTaxRates';
import UAECorporateTaxCard from '../components/tax/UAECorporateTaxCard';
import UKTaxCard from '../components/tax/UKTaxCard';
import TaxGuidelines from '../components/tax/TaxGuidelines';
import { useCurrency } from '@/components/contexts/CurrencyContext';
import { convertCurrency, formatCurrency } from '@/components/utils/currency';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function TaxCalculator() {
  const [transactions, setTransactions] = useState([]);
  const [properties, setProperties] = useState([]);
  const [propertyOwners, setPropertyOwners] = useState([]); // New state for property owners
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState('all');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedCountry, setSelectedCountry] = useState('UAE');
  const [taxData, setTaxData] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    netIncome: 0,
    taxableIncome: 0,
    estimatedTax: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null); // New state for current user
  const { globalCurrency } = useCurrency();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (transactions.length > 0) {
      filterAndCalculate();
    }
  }, [selectedProperty, selectedYear, transactions, selectedCountry, globalCurrency]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const userEmail = user.email;

      const [transactionsData, propertiesData, ownersData] = await Promise.all([
        Transaction.list('-date'),
        Property.list('-created_date'),
        PropertyOwner.list('-created_date')
      ]);

      // Filter to only show user's created records
      const userProperties = propertiesData.filter(p => p.created_by_user === userEmail);
      const userOwners = ownersData.filter(o => o.created_by_user === userEmail);
      const userPropertyIds = userProperties.map(p => p.id);
      const userTransactions = transactionsData.filter(t => 
        userPropertyIds.includes(t.property_id) && t.created_by_user === userEmail
      );

      setTransactions(userTransactions);
      setProperties(userProperties);
      setPropertyOwners(userOwners);
    } catch (error) {
      console.error("Error loading data:", error);
    }
    setIsLoading(false);
  };

  const calculateTax = (income, country) => {
    let tax = 0;
    
    if (country === 'UAE') {
      // UAE has no personal income tax on rental income
      // Only corporate tax applies for business entities
      return 0;
    } else if (country === 'UK') {
      // UK Income Tax rates for 2024/25
      const personalAllowance = 12570; // £12,570 personal allowance
      const basicRate = 0.20; // 20% basic rate up to £50,270
      const higherRate = 0.40; // 40% higher rate £50,271 to £125,140
      const additionalRate = 0.45; // 45% additional rate above £125,140
      
      const taxableIncome = Math.max(0, income - personalAllowance);
      
      if (taxableIncome <= 0) return 0;
      
      if (taxableIncome <= 37700) { // £50,270 - £12,570
        tax = taxableIncome * basicRate;
      } else if (taxableIncome <= 112570) { // £125,140 - £12,570
        tax = 37700 * basicRate + (taxableIncome - 37700) * higherRate;
      } else {
        tax = 37700 * basicRate + 74870 * higherRate + (taxableIncome - 112570) * additionalRate;
      }
    }
    
    return tax;
  };

  const filterAndCalculate = () => {
    let currentTransactions = transactions;

    // Filter by year
    currentTransactions = currentTransactions.filter(t => new Date(t.date).getFullYear() === selectedYear);

    // Filter by property
    if (selectedProperty !== 'all') {
      currentTransactions = currentTransactions.filter(t => t.property_id === selectedProperty);
    }

    setFilteredTransactions(currentTransactions);

    // Calculate totals in the selected global currency
    const totalIncome = currentTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + convertCurrency(t.amount, t.currency, globalCurrency), 0);

    const totalExpenses = currentTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + convertCurrency(t.amount, t.currency, globalCurrency), 0);
      
    const netIncome = totalIncome - totalExpenses;
    const taxableIncome = Math.max(0, netIncome);
    
    // Convert to country's base currency for tax calculation
    let incomeInCountryCurrency = taxableIncome;
    if (selectedCountry === 'UAE') {
      incomeInCountryCurrency = convertCurrency(taxableIncome, globalCurrency, 'AED');
    } else if (selectedCountry === 'UK') {
      incomeInCountryCurrency = convertCurrency(taxableIncome, globalCurrency, 'GBP');
    }
    
    const taxInCountryCurrency = calculateTax(incomeInCountryCurrency, selectedCountry);
    const estimatedTax = convertCurrency(taxInCountryCurrency, 
      selectedCountry === 'UAE' ? 'AED' : 'GBP', 
      globalCurrency);

    setTaxData({ totalIncome, totalExpenses, netIncome, taxableIncome, estimatedTax });
  };
  
  const availableYears = [...new Set(transactions.map(t => new Date(t.date).getFullYear()))].sort((a, b) => b - a);

  if (isLoading) {
    return (
      <div className="p-6 md:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <Skeleton className="h-12 w-1/3" />
          <div className="grid md:grid-cols-3 gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 flex items-center gap-3">
              <Calculator className="w-8 h-8" />
              Tax Calculator
            </h1>
            <p className="text-slate-600 font-medium">Calculate your property income tax based on country-specific rates</p>
          </div>
        </div>

        {/* Filters */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-4 gap-4">
              <div className="w-full">
                <label htmlFor="country-filter" className="text-sm font-medium text-slate-600 block mb-1">Tax Jurisdiction</label>
                <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                  <SelectTrigger id="country-filter">
                    <Globe className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UAE">United Arab Emirates</SelectItem>
                    <SelectItem value="UK">United Kingdom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="w-full">
                <label htmlFor="property-filter" className="text-sm font-medium text-slate-600 block mb-1">Property</label>
                <Select value={selectedProperty} onValueChange={setSelectedProperty}>
                  <SelectTrigger id="property-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Properties</SelectItem>
                    {properties.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-full">
                <label htmlFor="year-filter" className="text-sm font-medium text-slate-600 block mb-1">Tax Year</label>
                <Select value={selectedYear} onValueChange={(val) => setSelectedYear(Number(val))}>
                  <SelectTrigger id="year-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {availableYears.map(year => (
                      <SelectItem key={year} value={year}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="calculator" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="calculator" className="flex items-center gap-2">
              <Calculator className="w-4 h-4" />
              Tax Calculator
            </TabsTrigger>
            <TabsTrigger value="guidelines" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Tax Guidelines
            </TabsTrigger>
          </TabsList>

          <TabsContent value="calculator" className="space-y-8 mt-8">
            {/* Tax Summary */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <TaxSummaryCard 
                title="Total Income" 
                amount={taxData.totalIncome} 
                icon={TrendingUp} 
                color="green" 
                currency={globalCurrency}
              />
              <TaxSummaryCard 
                title="Total Expenses" 
                amount={taxData.totalExpenses} 
                icon={TrendingDown} 
                color="red" 
                currency={globalCurrency}
              />
              <TaxSummaryCard 
                title="Net Income" 
                amount={taxData.netIncome} 
                icon={DollarSign} 
                color="blue" 
                currency={globalCurrency}
              />
            </div>

            {/* Country-Specific Tax Cards */}
            <div className="grid lg:grid-cols-2 gap-8">
              <CountryTaxRates selectedCountry={selectedCountry} />
              
              {selectedCountry === 'UAE' ? (
                <UAECorporateTaxCard 
                  netIncome={taxData.netIncome} 
                  financialYear={selectedYear} 
                  baseCurrency={globalCurrency} 
                />
              ) : (
                <UKTaxCard 
                  netIncome={taxData.netIncome}
                  taxYear={selectedYear}
                  baseCurrency={globalCurrency}
                  estimatedTax={taxData.estimatedTax}
                />
              )}
            </div>

            {/* Tax Estimation Summary */}
            <Card className="bg-white/80 backdrop-blur-sm border-slate-200">
              <CardHeader>
                <CardTitle>Tax Estimation Summary - {selectedCountry} ({globalCurrency})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-4 border rounded-lg">
                  <p className="font-medium text-slate-700">Taxable Income (Net Income)</p>
                  <p className="font-bold text-lg text-slate-800">{formatCurrency(taxData.taxableIncome, globalCurrency)}</p>
                </div>
                <div className="flex justify-between items-center p-4 border rounded-lg">
                  <p className="font-medium text-slate-700">Tax Jurisdiction</p>
                  <p className="font-bold text-lg text-slate-800">{selectedCountry === 'UAE' ? 'United Arab Emirates' : 'United Kingdom'}</p>
                </div>
                <div className="flex justify-between items-center p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="font-bold text-blue-800">Estimated Tax Liability</p>
                  <p className="font-extrabold text-xl text-blue-900">{formatCurrency(taxData.estimatedTax, globalCurrency)}</p>
                </div>
                <p className="text-xs text-center text-slate-500 pt-4">
                  Disclaimer: This is a simplified estimation based on general tax rates. Consult with a qualified tax advisor for accurate calculations and advice specific to your situation.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="guidelines" className="mt-8">
            <TaxGuidelines selectedCountry={selectedCountry} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
