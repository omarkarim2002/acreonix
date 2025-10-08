import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building, TrendingUp } from "lucide-react";
import { BusinessAccount } from '@/api/entities';
import { User } from '@/api/entities';
import { convertCurrency } from '@/components/utils/currency';

export default function UAECorporateTaxCard({ netIncome, financialYear, baseCurrency }) {
    const [businessName, setBusinessName] = useState('Your Business');
    const [calculation, setCalculation] = useState(null);

    useEffect(() => {
        const fetchBusinessData = async () => {
            try {
                const user = await User.me();
                const accounts = await BusinessAccount.filter({ business_owner_email: user.email });
                if (accounts.length > 0) {
                    setBusinessName(accounts[0].business_name);
                }
            } catch (error) {
                console.error("Could not fetch business name for tax card.", error);
            }
        };

        fetchBusinessData();
    }, []);

    useEffect(() => {
        // UAE Corporate Tax calculation is always in AED.
        const netIncomeAED = convertCurrency(netIncome || 0, baseCurrency, 'AED');
        
        const taxThreshold = 375000;
        const taxRate = 0.09;

        const taxableProfit = Math.max(0, netIncomeAED);
        const corporateTax = Math.max(0, taxableProfit - taxThreshold) * taxRate;
        const effectiveRate = taxableProfit > 0 ? (corporateTax / taxableProfit) * 100 : 0;

        setCalculation({
            taxableProfit,
            corporateTax,
            taxThreshold,
            effectiveRate,
        });

    }, [netIncome, baseCurrency]);

    if (!calculation) {
        return (
            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-800">
                        <Building className="w-5 h-5 text-slate-600" />
                        UAE Corporate Tax Summary
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p>Calculating...</p>
                </CardContent>
            </Card>
        );
    }
  
    return (
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-800">
                    <Building className="w-5 h-5 text-slate-600" />
                    UAE Corporate Tax Summary - {businessName}
                </CardTitle>
                <p className="text-slate-600">Financial Year: {financialYear}</p>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Summary Grid */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="w-4 h-4 text-green-600" />
                            <span className="text-sm font-medium text-green-800">Taxable Profit</span>
                        </div>
                        <p className="text-2xl font-bold text-green-900">
                            AED {calculation.taxableProfit.toLocaleString(undefined, {maximumFractionDigits: 0})}
                        </p>
                    </div>

                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                            <Building className="w-4 h-4 text-red-600" />
                            <span className="text-sm font-medium text-red-800">Corporate Tax Due</span>
                        </div>
                        <p className="text-2xl font-bold text-red-900">
                            AED {calculation.corporateTax.toLocaleString(undefined, {maximumFractionDigits: 0})}
                        </p>
                        <p className="text-xs text-red-700 mt-1">
                            @ {calculation.effectiveRate.toFixed(2)}% effective rate
                        </p>
                    </div>
                </div>

                {/* Tax Calculation Breakdown */}
                <div className="space-y-3">
                    <h4 className="font-semibold text-slate-700">Tax Calculation Breakdown</h4>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between p-2 bg-slate-50 rounded">
                            <span>Taxable Profit</span>
                            <span>AED {calculation.taxableProfit.toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                        </div>
                        <div className="flex justify-between p-2 bg-slate-50 rounded">
                            <span>Tax-free threshold (0% rate)</span>
                            <span>AED {Math.min(calculation.taxableProfit, calculation.taxThreshold).toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                        </div>
                        {calculation.taxableProfit > calculation.taxThreshold && (
                            <div className="flex justify-between p-2 bg-red-50 rounded">
                                <span>Profit above threshold (9% rate)</span>
                                <span>AED {(calculation.taxableProfit - calculation.taxThreshold).toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                            </div>
                        )}
                        <div className="flex justify-between p-3 bg-red-100 rounded font-semibold">
                            <span>Total Corporate Tax</span>
                            <span>AED {calculation.corporateTax.toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                        </div>
                    </div>
                </div>

                {/* Important Notes */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                    <h4 className="font-semibold text-slate-700 mb-2">UAE Corporate Tax Notes</h4>
                    <ul className="text-sm text-slate-600 space-y-1">
                        <li>• Based on UAE Federal Decree Law No. 47 of 2022</li>
                        <li>• 0% rate for profits up to AED 375,000 per year</li>
                        <li>• 9% rate for profits above AED 375,000 per year</li>
                        <li>• Rental income from owned properties is typically not subject to corporate tax.</li>
                        <li>• This calculator is for estimation purposes if the income were considered business profit.</li>
                        <li>• Consult a UAE tax advisor for official guidance.</li>
                    </ul>
                </div>
            </CardContent>
        </Card>
    );
}