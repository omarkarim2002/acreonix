import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/components/utils/currency";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";

export default function TaxSummaryCard({ title, amount, icon: Icon, color, currency }) {
  const colorClasses = {
    green: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-800',
      icon: 'text-green-600'
    },
    red: {
      bg: 'bg-red-50',
      border: 'border-red-200', 
      text: 'text-red-800',
      icon: 'text-red-600'
    },
    blue: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-800', 
      icon: 'text-blue-600'
    }
  };

  const colors = colorClasses[color] || colorClasses.blue;

  return (
    <Card className={`${colors.bg} ${colors.border} border shadow-lg`}>
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <Icon className={`w-5 h-5 ${colors.icon}`} />
          <h3 className={`font-semibold ${colors.text}`}>{title}</h3>
        </div>
        <div className="flex items-center gap-2">
          <CurrencyIcon currency={currency} className={`w-6 h-6 ${colors.icon}`} />
          <p className={`text-2xl font-bold ${colors.text}`}>
            {formatCurrency(amount, currency)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}