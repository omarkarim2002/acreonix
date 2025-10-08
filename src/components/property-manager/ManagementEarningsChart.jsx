import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp } from "lucide-react";
import { convertCurrency } from "@/components/utils/currency";
import { useCurrency } from "@/components/contexts/CurrencyContext";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

export default function ManagementEarningsChart({ properties, managementFees, propertyOwners }) {
  const { globalCurrency } = useCurrency();
  
  const chartData = useMemo(() => {
    const ownerEarnings = {};
    
    properties.forEach(property => {
      const owner = propertyOwners.find(o => o.id === property.owner_id);
      const fee = managementFees.find(f => f.property_id === property.id);
      
      if (owner && fee && property.ownership_type === 'managing') {
        const ownerName = owner.name;
        const monthlyRent = property.rent_period === 'yearly' 
          ? (property.monthly_rent || 0) / 12 
          : (property.monthly_rent || 0);
        
        let monthlyEarning = 0;
        if (fee.fee_type === 'percentage') {
          monthlyEarning = monthlyRent * (fee.fee_percentage / 100);
        } else {
          monthlyEarning = fee.fixed_amount || 0;
        }
        
        // Convert to global currency
        const convertedEarning = convertCurrency(monthlyEarning, property.currency, globalCurrency);
        
        if (!ownerEarnings[ownerName]) {
          ownerEarnings[ownerName] = { owner: ownerName, monthly: 0, yearly: 0, properties: 0 };
        }
        
        ownerEarnings[ownerName].monthly += convertedEarning;
        ownerEarnings[ownerName].yearly += convertedEarning * 12;
        ownerEarnings[ownerName].properties += 1;
      }
    });
    
    return Object.values(ownerEarnings);
  }, [properties, managementFees, propertyOwners, globalCurrency]);

  const pieData = chartData.map(item => ({
    name: item.owner,
    value: item.yearly
  }));

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-800">
            <TrendingUp className="w-5 h-5 text-slate-600" />
            Management Earnings by Owner ({globalCurrency})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {chartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-slate-500">
              <div className="text-center">
                <TrendingUp className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p>No management fees configured</p>
                <p className="text-sm">Set up fees for managed properties</p>
              </div>
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="owner" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip 
                    formatter={(value, name) => [`${globalCurrency} ${value.toLocaleString()}`, name === 'yearly' ? 'Annual' : 'Monthly']}
                  />
                  <Bar dataKey="yearly" fill="#10b981" name="yearly" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
        <CardHeader>
          <CardTitle className="text-slate-800">Earnings Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          {pieData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-slate-500">
              <div className="text-center">
                <TrendingUp className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p>No data available</p>
              </div>
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${globalCurrency} ${value.toLocaleString()}`, 'Annual Earnings']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}