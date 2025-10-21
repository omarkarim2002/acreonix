import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';

export default function SalesPipelineChart({ properties = [] }) {
  const data = [
    { name: 'Active', count: properties.filter(p => p.status === 'active').length, fill: '#22c55e' },
    { name: 'Pending', count: properties.filter(p => p.status === 'pending').length, fill: '#f59e0b' },
    { name: 'Sold', count: properties.filter(p => p.status === 'sold').length, fill: '#3b82f6' },
    { name: 'Withdrawn', count: properties.filter(p => p.status === 'withdrawn').length, fill: '#64748b' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-slate-600" />
            Sales Pipeline
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(5px)',
                borderRadius: '0.5rem',
                border: '1px solid #e2e8f0',
              }}
            />
            <Legend />
            <Bar dataKey="count" name="Properties" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}