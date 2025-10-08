import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, DollarSign, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function PropertyReportCard({ properties, transactions, isLoading }) {
  const getPropertyMetrics = (propertyId) => {
    const propertyTransactions = transactions.filter(t => t.property_id === propertyId);
    const income = propertyTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + (t.amount || 0), 0);
    const expenses = propertyTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + (t.amount || 0), 0);
    
    return {
      income,
      expenses,
      netIncome: income - expenses,
      transactionCount: propertyTransactions.length
    };
  };

  if (isLoading) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Property Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="p-4 border rounded-xl animate-pulse">
                <Skeleton className="h-5 w-48 mb-4" />
                <div className="grid grid-cols-3 gap-4">
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-8 w-20" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-800">
          <Building2 className="w-5 h-5 text-slate-600" />
          Property Performance Breakdown
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {properties.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <Building2 className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p className="font-medium">No properties in selected period</p>
              <p className="text-sm">Adjust your filters to see property data</p>
            </div>
          ) : (
            properties.map((property) => {
              const metrics = getPropertyMetrics(property.id);
              const profitMargin = metrics.income > 0 ? ((metrics.netIncome / metrics.income) * 100) : 0;
              
              return (
                <div key={property.id} className="p-6 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors duration-200">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-lg text-slate-800">{property.name}</h3>
                      <p className="text-slate-600">{property.description}</p>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="outline" className="text-xs">
                          {property.property_type}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          ${property.monthly_rent?.toLocaleString()}/month
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-600">Transactions</p>
                      <p className="font-bold text-slate-800">{metrics.transactionCount}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-6">
                    <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <DollarSign className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-green-800">Income</span>
                      </div>
                      <p className="text-xl font-bold text-green-900">
                        ${metrics.income.toLocaleString()}
                      </p>
                    </div>

                    <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <DollarSign className="w-4 h-4 text-red-600" />
                        <span className="text-sm font-medium text-red-800">Expenses</span>
                      </div>
                      <p className="text-xl font-bold text-red-900">
                        ${metrics.expenses.toLocaleString()}
                      </p>
                    </div>

                    <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <TrendingUp className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-800">Net Profit</span>
                      </div>
                      <p className={`text-xl font-bold ${metrics.netIncome >= 0 ? 'text-blue-900' : 'text-red-600'}`}>
                        ${metrics.netIncome.toLocaleString()}
                      </p>
                      <p className="text-xs text-blue-700 mt-1">
                        {profitMargin.toFixed(1)}% margin
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}