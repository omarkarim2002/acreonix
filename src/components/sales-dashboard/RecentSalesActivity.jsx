import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { List, GitPullRequest, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

export default function RecentSalesActivity({ offers = [], transactions = [], formatCurrency }) {
  const completedSales = transactions.filter(t => t.category === 'sale_proceeds' && t.status === 'completed');

  const combinedActivity = [
    ...offers.map(o => ({ type: 'offer', ...o, date: o.offer_date })),
    ...completedSales.map(s => ({ type: 'sale', ...s }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <List className="w-5 h-5 text-slate-600" />
            Recent Sales Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          <div className="space-y-4">
            {combinedActivity.length > 0 ? (
              combinedActivity.map((item, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className="mt-1">
                    {item.type === 'offer' ? (
                      <GitPullRequest className="w-5 h-5 text-amber-500" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">
                      {item.type === 'offer' ? 'New Offer' : 'Property Sold'}
                    </p>
                    <p className="text-sm text-slate-600">
                      {item.type === 'offer' 
                        ? `Offer of ${formatCurrency(item.offer_amount, 'USD')} from ${item.buyer_name}`
                        : `Sale completed for ${formatCurrency(item.amount, item.currency)}`
                      }
                    </p>
                     <p className="text-xs text-slate-400 mt-1">{format(new Date(item.date), 'MMM d, yyyy')}</p>
                  </div>
                   <Badge variant="outline" className={`ml-auto capitalize ${item.status === 'completed' || item.status === 'accepted' ? 'text-green-700' : 'text-slate-600'}`}>
                      {item.status}
                    </Badge>
                </div>
              ))
            ) : (
              <p className="text-center py-16 text-slate-500">No recent sales activity.</p>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}