import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, Calendar, DollarSign } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format, addDays, startOfYear, endOfYear } from "date-fns";
import { formatCurrency, convertCurrency } from '@/components/utils/currency';
import { useCurrency } from "@/components/contexts/CurrencyContext";

export default function OutstandingItems({ properties, tenants, maintenanceRequests, transactions, isLoading, currency }) {
  const { globalCurrency } = useCurrency();
  const effectiveCurrency = currency || globalCurrency;

  const calculatedData = useMemo(() => {
    if (!properties || !transactions) {
      return {
        outstandingAmount: 0,
        expectedIncome: 0,
        actualIncome: 0
      };
    }

    const now = new Date();
    const yearStart = startOfYear(now);
    const yearEnd = endOfYear(now);

    // Calculate expected income for the year from owned properties
    const ownedProperties = properties.filter(p => p.ownership_type === 'owned' || !p.ownership_type);
    const expectedIncome = ownedProperties.reduce((sum, property) => {
      const annualRent = property.annual_rent || 0;
      const rentInEffectiveCurrency = convertCurrency(annualRent, property.currency || 'USD', effectiveCurrency);
      return sum + rentInEffectiveCurrency;
    }, 0);

    // Calculate actual income received this year from income transactions
    const yearTransactions = transactions.filter(t => {
      const transDate = new Date(t.date);
      return transDate >= yearStart && transDate <= yearEnd;
    });

    const actualIncome = yearTransactions
      .filter(t => t.type === 'income' && t.category !== 'management_income' && t.status === 'completed')
      .reduce((sum, t) => {
        const amountInEffectiveCurrency = convertCurrency(t.amount || 0, t.currency || 'USD', effectiveCurrency);
        return sum + amountInEffectiveCurrency;
      }, 0);

    const outstandingAmount = Math.max(0, expectedIncome - actualIncome);

    return {
      outstandingAmount,
      expectedIncome,
      actualIncome
    };
  }, [properties, transactions, effectiveCurrency]);

  if (isLoading) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Outstanding Items
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Array(3).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const occupiedProperties = properties?.filter(p => p.status === 'occupied') || [];
  const vacantProperties = properties?.filter(p => p.status === 'vacant') || [];
  const maintenanceProperties = properties?.filter(p => p.status === 'maintenance') || [];

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-800">
          <AlertTriangle className="w-5 h-5 text-slate-600" />
          Outstanding Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Outstanding Rent */}
        <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl">
          <div className="flex items-center gap-3 mb-3">
            <DollarSign className="w-5 h-5 text-amber-600" />
            <h3 className="font-bold text-amber-800">Outstanding Rent</h3>
          </div>
          <p className="text-2xl font-bold text-amber-900 mb-2">
            {formatCurrency(calculatedData.outstandingAmount, effectiveCurrency, { maximumFractionDigits: 0 })}
          </p>
          <p className="text-sm text-amber-700">
            Expected vs. received this year
          </p>
        </div>

        {/* Property Status Summary */}
        <div className="space-y-3">
          <h4 className="font-semibold text-slate-700">Property Status</h4>
          
          <div className="grid gap-3">
            <div className="flex justify-between items-center p-3 bg-green-50 border border-green-200 rounded-lg">
              <span className="text-green-800 font-medium">Occupied</span>
              <span className="text-green-900 font-bold">{occupiedProperties.length}</span>
            </div>
            
            {vacantProperties.length > 0 && (
              <div className="flex justify-between items-center p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <span className="text-amber-800 font-medium">Vacant</span>
                <span className="text-amber-900 font-bold">{vacantProperties.length}</span>
              </div>
            )}
            
            {maintenanceProperties.length > 0 && (
              <div className="flex justify-between items-center p-3 bg-red-50 border border-red-200 rounded-lg">
                <span className="text-red-800 font-medium">Maintenance</span>
                <span className="text-red-900 font-bold">{maintenanceProperties.length}</span>
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Reminders */}
        <div className="space-y-3">
          <h4 className="font-semibold text-slate-700">This Month</h4>
          
          <Alert className="border-blue-200 bg-blue-50">
            <Calendar className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              <span className="font-medium">Rent Due:</span> {format(addDays(new Date(), 5), 'MMM d')}
              <br />
              <span className="text-sm text-blue-600">Expected: {formatCurrency(calculatedData.expectedIncome / 12, effectiveCurrency, { maximumFractionDigits: 0 })}</span>
            </AlertDescription>
          </Alert>
          
          <div className="text-center pt-4 text-slate-500">
            <p className="text-sm">
              Track your rental income and expenses efficiently
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}