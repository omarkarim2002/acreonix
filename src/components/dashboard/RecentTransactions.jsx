
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Receipt, TrendingUp, TrendingDown, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const categoryColors = {
  rent_expected: "bg-blue-100 text-blue-800",
  rent_received: "bg-green-100 text-green-800", 
  maintenance: "bg-orange-100 text-orange-800",
  utilities: "bg-purple-100 text-purple-800",
  insurance: "bg-indigo-100 text-indigo-800",
  taxes: "bg-red-100 text-red-800"
};

export default function RecentTransactions({ transactions, properties, isLoading }) {
  const getPropertyName = (propertyId) => {
    if (!properties) return 'Unknown Property';
    const property = properties.find(p => p.id === propertyId);
    return property?.name || 'Unknown Property';
  };

  // Show only the 5 most recent transactions
  const recentTransactions = transactions.slice(0, 5);

  if (isLoading) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="w-5 h-5" />
            Recent Transactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array(5).fill(0).map((_, i) => (
              <div key={i} className="flex justify-between items-center p-4 border rounded-xl animate-pulse">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-6 w-16" />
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
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2 text-slate-800">
            <Receipt className="w-5 h-5 text-slate-600" />
            Recent Transactions
          </CardTitle>
          <Link to={createPageUrl("Transactions")}>
            <Button variant="outline" size="sm">
              View All <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recentTransactions.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <Receipt className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p className="font-medium">No transactions yet</p>
              <p className="text-sm">Start by adding income or expense entries</p>
            </div>
          ) : (
            recentTransactions.map((transaction) => (
              <div key={transaction.id} className="flex justify-between items-center p-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors duration-200">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${
                    transaction.type === 'income' 
                      ? 'bg-green-100 text-green-600' 
                      : 'bg-red-100 text-red-600'
                  }`}>
                    {transaction.type === 'income' ? (
                      <TrendingUp className="w-4 h-4" />
                    ) : (
                      <TrendingDown className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{transaction.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-sm text-slate-600">{getPropertyName(transaction.property_id)}</p>
                      <Badge variant="outline" className={`text-xs ${categoryColors[transaction.category] || 'bg-gray-100 text-gray-800'}`}>
                        {transaction.category?.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {format(new Date(transaction.date), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-lg font-bold ${
                    transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transaction.type === 'income' ? '+' : '-'}${transaction.amount?.toLocaleString()}
                  </p>
                </div>
              </div>
            ))
          )}
          
          {/* Show total count if there are more transactions */}
          {transactions.length > 5 && (
            <div className="pt-3 border-t border-slate-200 text-center">
              <p className="text-sm text-slate-600">
                Showing 5 of {transactions.length} transactions
              </p>
              <Link to={createPageUrl("Transactions")}>
                <Button variant="outline" size="sm" className="mt-2">
                  View All {transactions.length} Transactions
                </Button>
              </Link>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
