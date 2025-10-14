
import React from 'react';
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Eye, Share2, Star } from "lucide-react";
import { CurrencyIcon } from '@/components/ui/CurrencyIcon';
import { formatCurrency } from "@/components/utils/currency";

export default function FinanceAccountCard({
  account,
  balance,
  onEdit,
  onDelete,
  onView,
  onShare,
  access,
  globalCurrency,
}) {
  const accountTypeColors = {
    asset: "bg-green-100 text-green-800 border-green-200",
    liability: "bg-red-100 text-red-800 border-red-200",
    equity: "bg-indigo-100 text-indigo-800 border-indigo-200",
    revenue: "bg-blue-100 text-blue-800 border-blue-200",
    expense: "bg-amber-100 text-amber-800 border-amber-200",
  };

  const accessTypeColors = {
    owner: "bg-blue-100 text-blue-800 border-blue-200",
    shared: "bg-purple-100 text-purple-800 border-purple-200",
  };

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col justify-between overflow-hidden">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="font-bold text-slate-800 text-lg">{account.account_name}</h3>
            <p className="text-sm text-slate-500">#{account.account_number}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge className={`${accountTypeColors[account.account_type]} text-xs font-medium`}>
              {account.account_type}
            </Badge>
            {access.type !== 'unknown' && (
              <Badge className={`${accessTypeColors[access.type]} text-xs font-medium`}>
                <Star className="w-3 h-3 mr-1" />
                {access.label}
              </Badge>
            )}
          </div>
        </div>

        <p className="text-xs text-slate-600 mb-4 h-8 overflow-hidden">
          {account.description || 'No description provided.'}
        </p>

        <div className="flex items-center gap-2">
          <CurrencyIcon currency={globalCurrency} className="w-5 h-5 text-green-600" />
          <span className="text-2xl font-bold text-slate-800">{formatCurrency(balance, globalCurrency)}</span>
          <span className="text-sm text-slate-500 mt-1.5">Current Balance</span>
        </div>
      </CardContent>

      <CardFooter className="bg-slate-50/70 p-2 border-t border-slate-200 flex justify-end items-center gap-1">
        <Button variant="ghost" size="sm" onClick={onView} className="text-slate-600 hover:text-blue-600 hover:bg-blue-50">
          <Eye className="w-4 h-4 mr-1" />
          View
        </Button>
        {access.canEdit && (
          <Button variant="ghost" size="sm" onClick={onEdit} className="text-slate-600 hover:text-blue-600 hover:bg-blue-50">
            <Edit className="w-4 h-4 mr-1" />
            Edit
          </Button>
        )}
        {access.type === 'owner' && (
           <Button variant="ghost" size="sm" onClick={onShare} className="text-slate-600 hover:text-blue-600 hover:bg-blue-50">
             <Share2 className="w-4 h-4 mr-1" />
             Share
           </Button>
        )}
        {access.type === 'owner' && (
          <Button variant="ghost" size="sm" onClick={onDelete} className="text-red-500 hover:text-red-700 hover:bg-red-50">
            <Trash2 className="w-4 h-4 mr-1" />
            Delete
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
