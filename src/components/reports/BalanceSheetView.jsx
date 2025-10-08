import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileBarChart } from "lucide-react";

export default function BalanceSheetView({ reportData, period }) {
  const data = reportData || {};

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-800">
          <FileBarChart className="w-5 h-5 text-slate-600" />
          Balance Sheet Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Assets */}
          <div>
            <h3 className="font-semibold text-slate-700 mb-3 pb-2 border-b border-slate-200">Assets</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Cash from Operations</span>
                <span className="font-bold text-green-600">
                  ${(data.totalIncome || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Outstanding Receivables</span>
                <span className="font-bold text-amber-600">
                  ${(data.outstandingRent || 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Liabilities */}
          <div>
            <h3 className="font-semibold text-slate-700 mb-3 pb-2 border-b border-slate-200">Expenses</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Operating Expenses</span>
                <span className="font-bold text-red-600">
                  ${(data.totalExpenses || 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Net Worth */}
          <div className="pt-4 border-t-2 border-slate-300">
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold text-slate-800">Net Income</span>
              <span className={`text-xl font-bold ${
                (data.netIncome || 0) >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                ${(data.netIncome || 0).toLocaleString()}
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-2">
              For the {period.replace(/_/g, ' ')} period
            </p>
          </div>

          {/* Key Metrics */}
          <div className="bg-slate-50 rounded-lg p-4">
            <h4 className="font-semibold text-slate-700 mb-3">Key Performance Indicators</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-600">Collection Rate</span>
                <p className="font-bold text-slate-800">
                  {data.expectedIncome ? 
                    ((data.totalIncome / data.expectedIncome) * 100).toFixed(1) + '%' : 
                    'N/A'
                  }
                </p>
              </div>
              <div>
                <span className="text-slate-600">Expense Ratio</span>
                <p className="font-bold text-slate-800">
                  {data.totalIncome ? 
                    ((data.totalExpenses / data.totalIncome) * 100).toFixed(1) + '%' : 
                    'N/A'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}