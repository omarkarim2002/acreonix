import React from 'react';
import InteractiveStatsCard from '../dashboard/InteractiveStatsCard';
import { DollarSign, Home, BarChart, Percent } from 'lucide-react';

export default function SalesStatsCards({ properties = [], transactions = [], formatCurrency }) {
  const totalSalesValue = properties
    .filter(p => p.status === 'sold' && p.sold_price)
    .reduce((sum, p) => sum + p.sold_price, 0);

  const totalCommission = transactions
    .filter(t => t.category === 'agent_commission' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  const activeListings = properties.filter(p => p.status === 'active').length;

  const averageCommissionRate = () => {
    const commissionTransactions = transactions.filter(t => t.category === 'agent_commission' && t.status === 'completed');
    if (commissionTransactions.length === 0) return 0;

    const totalRate = commissionTransactions.reduce((sum, t) => {
        const sale = properties.find(p => p.id === t.sale_property_id && p.status === 'sold' && p.sold_price);
        if (sale && sale.sold_price > 0) {
            return sum + (t.amount / sale.sold_price * 100);
        }
        return sum;
    }, 0);
    return totalRate / commissionTransactions.length;
  };
  
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      <InteractiveStatsCard
        title="Total Sales Value (Sold)"
        value={formatCurrency(totalSalesValue)}
        icon={DollarSign}
        description="Total value of all completed sales."
      />
      <InteractiveStatsCard
        title="Total Commission Earned"
        value={formatCurrency(totalCommission)}
        icon={BarChart}
        description="Total commissions from completed sales."
      />
      <InteractiveStatsCard
        title="Active Listings"
        value={activeListings}
        icon={Home}
        description="Number of properties currently on the market."
      />
      <InteractiveStatsCard
        title="Average Commission Rate"
        value={`${averageCommissionRate().toFixed(2)}%`}
        icon={Percent}
        description="Average commission across all sales."
      />
    </div>
  );
}