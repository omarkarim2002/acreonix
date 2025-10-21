import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Home, Building } from 'lucide-react';
import { formatCurrency } from '../utils/currency';

export default function MySalesProperties({ properties = [] }) {
  const statusColors = {
    active: 'bg-green-100 text-green-800',
    pending: 'bg-amber-100 text-amber-800',
    sold: 'bg-blue-100 text-blue-800',
    withdrawn: 'bg-slate-100 text-slate-800',
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Home className="w-5 h-5 text-slate-600" />
          My Sales Listings
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          <div className="space-y-4">
            {properties.length > 0 ? (
              properties.map(prop => (
                <div key={prop.id} className="flex justify-between items-center p-3 rounded-lg bg-slate-50/70 hover:bg-slate-100 transition-colors">
                  <div>
                    <p className="font-semibold text-slate-800">{prop.name}</p>
                    <p className="text-sm text-slate-500">{prop.address}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-700">{formatCurrency(prop.listing_price, prop.currency)}</p>
                    <Badge className={`mt-1 text-xs ${statusColors[prop.status]}`}>
                      {prop.status}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-16 text-slate-500">
                <Building className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                <p>No sales properties assigned.</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}