
import React, { useState, useEffect } from "react";
import { Property } from "@/api/entities";
import { Transaction } from "@/api/entities";
import { BalanceSheet } from "@/api/entities";
import { User } from "@/api/entities"; // Added User import
import { PropertyShare } from "@/api/entities"; // Added PropertyShare import
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileBarChart, Calendar, DollarSign, Download, Globe } from "lucide-react"; // Added Globe icon
import { format, startOfYear, endOfYear, startOfMonth, endOfMonth, isBefore, isAfter, subYears, getMonth } from "date-fns";

import BalanceSheetView from "../components/reports/BalanceSheetView";
import ProfitLossChart from "../components/reports/ProfitLossChart";
import PropertyReportCard from "../components/reports/PropertyReportCard";

import { useCurrency } from "@/components/contexts/CurrencyContext"; // Added useCurrency import
import { convertCurrency, formatCurrency } from "@/components/utils/currency"; // Added currency utils
import { CurrencyIcon } from "@/components/ui/CurrencyIcon"; // Added CurrencyIcon import

export default function Reports() {
  const [properties, setProperties] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState("year_to_date");
  const [selectedProperty, setSelectedProperty] = useState("all");
  const [reportData, setReportData] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null); // Added currentUser state
  const [selectedCurrency, setSelectedCurrency] = useState(""); // Added selectedCurrency state
  
  const { globalCurrency } = useCurrency();
  const effectiveCurrency = selectedCurrency || globalCurrency; // Derive effectiveCurrency

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!isLoading && properties.length && transactions.length) { // Ensure properties and transactions are loaded
      generateReports();
    } else if (!isLoading && (!properties.length || !transactions.length)) {
      // If data is loaded but properties/transactions are empty, still generate an empty report
      generateReports();
    }
  }, [properties, transactions, selectedPeriod, selectedProperty, effectiveCurrency, isLoading]); // Added effectiveCurrency and isLoading

  const loadData = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const userEmail = user.email;

      const [allProperties, allTransactions, allShares] = await Promise.all([
        Property.list('-created_date'),
        Transaction.list('-date'),
        PropertyShare.list()
      ]);

      const ownProperties = allProperties.filter(p => p.created_by_user === userEmail);
      const acceptedShares = allShares.filter(s => s.shared_with_email === userEmail && s.status === 'accepted');
      
      const dashboardSharedProperties = acceptedShares
        .filter(s => s.include_in_dashboard)
        .map(s => allProperties.find(p => p.id === s.property_id))
        .filter(Boolean); // Filter out undefined properties if any are not found

      // Combine and remove duplicates
      const userVisibleProperties = [...ownProperties, ...dashboardSharedProperties].filter((p, index, arr) => 
        arr.findIndex(prop => prop.id === p.id) === index
      );
      const userVisiblePropertyIds = userVisibleProperties.map(p => p.id);

      const userTransactions = allTransactions.filter(t => 
        userVisiblePropertyIds.includes(t.property_id) && t.created_by_user === userEmail
      );
      
      setProperties(userVisibleProperties);
      setTransactions(userTransactions);
    } catch (error) {
      console.error("Error loading data:", error);
      setProperties([]);
      setTransactions([]);
    }
    setIsLoading(false);
  };

  const getPeriodDates = () => {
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
      case "financial_year":
        const currentMonth = getMonth(now); // 0-11
        const currentYear = now.getFullYear();
        // Financial year is April to March. If we are in Jan-Mar, FY started last year.
        const financialYearStartYear = currentMonth < 3 ? currentYear - 1 : currentYear;
        // Start: April 1st, End: March 31st of the next year
        return { start: new Date(financialYearStartYear, 3, 1), end: new Date(financialYearStartYear + 1, 2, 31) };
      default:
        return { start: startOfYear(now), end: now }; // Default to year_to_date
    }
  };
  
  const convertToSelectedCurrency = (amount, fromCurrency) => {
    if (fromCurrency === effectiveCurrency) {
      return amount; // No conversion needed if currencies are already the same
    }
    return convertCurrency(amount, fromCurrency, effectiveCurrency);
  };

  const generateReports = () => {
    const { start, end } = getPeriodDates();
    
    const filteredTransactions = transactions.filter(transaction => {
      const transDate = new Date(transaction.date);
      const inDateRange = !isBefore(transDate, start) && !isAfter(transDate, end);
      const matchesProperty = selectedProperty === "all" || transaction.property_id === selectedProperty;
      return inDateRange && matchesProperty;
    });

    const filteredProperties = selectedProperty === "all" 
      ? properties 
      : properties.filter(p => p.id === selectedProperty);

    const income = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + convertToSelectedCurrency(t.amount || 0, t.currency), 0);
    
    const expenses = filteredTransactions
      .filter(t => t.type === 'expense')  
      .reduce((sum, t) => sum + convertToSelectedCurrency(t.amount || 0, t.currency), 0);
      
    // Calculate months in period more accurately for expected income
    // This calculation now properly covers the time difference and divides by average days in a month.
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const monthsInPeriod = Math.max(1, diffDays / 30.44); // Ensure at least 1 month

    const expectedIncome = filteredProperties.reduce((sum, p) => {
      // Assuming property objects have 'annual_rent' and 'currency' fields.
      // If 'annual_rent' is not available, default to 0.
      const annualRentInSelectedCurrency = convertToSelectedCurrency(p.annual_rent || 0, p.currency || globalCurrency);
      return sum + (annualRentInSelectedCurrency / 12 * monthsInPeriod);
    }, 0);

    setReportData({
      totalIncome: income,
      totalExpenses: expenses,
      netIncome: income - expenses,
      expectedIncome,
      outstandingRent: Math.max(0, expectedIncome - income),
      transactions: filteredTransactions, // Keep original transactions here for detailed views/exports
      properties: filteredProperties
    });
  };

  const exportReport = () => {
    const data = {
      period: selectedPeriod,
      property: selectedProperty === "all" ? "All Properties" : properties.find(p => p.id === selectedProperty)?.name,
      ...reportData
    };
    
    const csvContent = [
      `Property Report - ${format(new Date(), 'MMMM yyyy')}`,
      `Period: ${selectedPeriod.replace(/_/g, ' ')}`,
      `Property: ${data.property}`,
      `Currency: ${effectiveCurrency}`, // Added effective currency to header
      '',
      'Financial Summary',
      `Total Income,${formatCurrency(data.totalIncome, effectiveCurrency, false)}`, // Use formatCurrency for summary, no symbol
      `Total Expenses,${formatCurrency(data.totalExpenses, effectiveCurrency, false)}`,
      `Net Income,${formatCurrency(data.netIncome, effectiveCurrency, false)}`,
      `Expected Income,${formatCurrency(data.expectedIncome, effectiveCurrency, false)}`,
      `Outstanding Rent,${formatCurrency(data.outstandingRent, effectiveCurrency, false)}`,
      '',
      'Transaction Details',
      `Date,Description,Property,Category,Type,Amount (${effectiveCurrency})`, // Updated header for amount column
      ...data.transactions.map(t => 
        // Convert transaction amount on export for consistency
        `${t.date},"${t.description}","${properties.find(p => p.id === t.property_id)?.name || 'Unknown'}",${t.category},${t.type},${convertToSelectedCurrency(t.amount, t.currency)}`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `property-report-${selectedPeriod}-${format(new Date(), 'yyyyMMdd')}.csv`; // Added date to filename
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
              Financial Reports
            </h1>
            <p className="text-slate-600 font-medium">
              Comprehensive analysis of your rental portfolio performance
            </p>
          </div>
          <Button 
            onClick={exportReport}
            variant="outline"
            className="bg-white border-slate-200 hover:bg-slate-50"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>

        {/* Filters */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200">
          <CardContent className="p-6">
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-slate-500" />
                <Select
                  value={selectedCurrency || globalCurrency} // Set value to selected or global if selected is empty
                  onValueChange={(value) => setSelectedCurrency(value === globalCurrency ? "" : value)} // Set to empty string if global currency is explicitly selected
                >
                  <SelectTrigger className="w-32 bg-white">
                    <SelectValue placeholder="Select Currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD"><div className="flex items-center gap-2"><CurrencyIcon currency="USD" /> USD</div></SelectItem>
                    <SelectItem value="GBP"><div className="flex items-center gap-2"><CurrencyIcon currency="GBP" /> GBP</div></SelectItem>
                    <SelectItem value="EUR"><div className="flex items-center gap-2"><CurrencyIcon currency="EUR" /> EUR</div></SelectItem>
                    <SelectItem value="AED"><div className="flex items-center gap-2"><CurrencyIcon currency="AED" /> AED</div></SelectItem>
                    {/* Add more currencies as needed */}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-500" />
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="current_month">Current Month</SelectItem>
                    <SelectItem value="year_to_date">Year to Date</SelectItem>
                    <SelectItem value="financial_year">Financial Year</SelectItem>
                    <SelectItem value="last_12_months">Last 12 Months</SelectItem>
                    <SelectItem value="last_year">Last Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <FileBarChart className="w-4 h-4 text-slate-500" />
                <Select value={selectedProperty} onValueChange={setSelectedProperty}>
                  <SelectTrigger className="w-48">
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
            </div>
          </CardContent>
        </Card>

        {/* Financial Overview */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-green-800 flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Total Income
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-900">
                {formatCurrency(reportData.totalIncome || 0, effectiveCurrency)}
              </p>
              <p className="text-sm text-green-700 mt-2">
                Expected: {formatCurrency(reportData.expectedIncome || 0, effectiveCurrency)}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-red-800 flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Total Expenses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-red-900">
                {formatCurrency(reportData.totalExpenses || 0, effectiveCurrency)}
              </p>
              <p className="text-sm text-red-700 mt-2">
                {reportData.totalIncome > 0 ? ((reportData.totalExpenses / reportData.totalIncome) * 100).toFixed(0) : 0}% of income
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-blue-800 flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Net Profit
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-blue-900">
                {formatCurrency(reportData.netIncome || 0, effectiveCurrency)}
              </p>
              <p className="text-sm text-blue-700 mt-2">
                {reportData.totalIncome > 0 ? ((reportData.netIncome / reportData.totalIncome) * 100).toFixed(0) : 0}% margin
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts and Detailed Reports */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* ProfitLossChart might also need currency context if it formats numbers */}
          <ProfitLossChart 
            transactions={reportData.transactions || []} 
            currency={effectiveCurrency}
            convertCurrency={convertToSelectedCurrency}
            formatCurrency={formatCurrency}
          />
          {/* BalanceSheetView might also need currency context if it formats numbers */}
          <BalanceSheetView 
            reportData={reportData} 
            period={selectedPeriod} 
            currency={effectiveCurrency}
            convertCurrency={convertToSelectedCurrency}
            formatCurrency={formatCurrency}
          />
        </div>

        {/* Property Breakdown */}
        <PropertyReportCard 
          properties={reportData.properties || []}
          transactions={reportData.transactions || []}
          isLoading={isLoading}
          currency={effectiveCurrency} // Pass effective currency
          convertCurrency={convertToSelectedCurrency} // Pass conversion function
          formatCurrency={formatCurrency} // Pass formatting function
        />
      </div>
    </div>
  );
}
