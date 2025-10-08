import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, TrendingUp, PoundSterling } from "lucide-react";
import { convertCurrency } from '@/components/utils/currency';

export default function UKTaxCard({ netIncome, taxYear, baseCurrency, estimatedTax }) {
    // Convert to GBP for UK tax calculation
    const netIncomeGBP = convertCurrency(netIncome || 0, baseCurrency, 'GBP');
    const estimatedTaxGBP = convertCurrency(estimatedTax || 0, baseCurrency, 'GBP');
    
    // UK tax thresholds for 2024/25
    const personalAllowance = 12570;
    const basicRateThreshold = 50270;
    const higherRateThreshold = 125140;
    
    const taxableIncome = Math.max(0, netIncomeGBP - personalAllowance);
    const effectiveRate = taxableIncome > 0 ? (estimatedTaxGBP / taxableIncome) * 100 : 0;

    return (
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-800">
                    <Building2 className="w-5 h-5 text-slate-600" />
                    UK Income Tax Summary
                </CardTitle>
                <p className="text-slate-600">Tax Year: {taxYear}/{(taxYear + 1).toString().slice(-2)}</p>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Summary Grid */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="w-4 h-4 text-green-600" />
                            <span className="text-sm font-medium text-green-800">Net Income</span>
                        </div>
                        <p className="text-2xl font-bold text-green-900">
                            £{netIncomeGBP.toLocaleString(undefined, {maximumFractionDigits: 0})}
                        </p>
                    </div>

                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                            <PoundSterling className="w-4 h-4 text-red-600" />
                            <span className="text-sm font-medium text-red-800">Income Tax Due</span>
                        </div>
                        <p className="text-2xl font-bold text-red-900">
                            £{estimatedTaxGBP.toLocaleString(undefined, {maximumFractionDigits: 0})}
                        </p>
                        <p className="text-xs text-red-700 mt-1">
                            @ {effectiveRate.toFixed(2)}% effective rate
                        </p>
                    </div>
                </div>

                {/* Tax Calculation Breakdown */}
                <div className="space-y-3">
                    <h4 className="font-semibold text-slate-700">UK Income Tax Breakdown</h4>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between p-2 bg-slate-50 rounded">
                            <span>Rental Income (Net)</span>
                            <span>£{netIncomeGBP.toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                        </div>
                        <div className="flex justify-between p-2 bg-slate-50 rounded">
                            <span>Personal Allowance</span>
                            <span>£{Math.min(netIncomeGBP, personalAllowance).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between p-2 bg-slate-50 rounded">
                            <span>Taxable Income</span>
                            <span>£{taxableIncome.toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                        </div>
                        {taxableIncome > 0 && (
                            <>
                                {taxableIncome <= 37700 && (
                                    <div className="flex justify-between p-2 bg-orange-50 rounded">
                                        <span>Basic Rate (20%)</span>
                                        <span>£{(taxableIncome * 0.20).toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                                    </div>
                                )}
                                {taxableIncome > 37700 && taxableIncome <= 112570 && (
                                    <>
                                        <div className="flex justify-between p-2 bg-orange-50 rounded">
                                            <span>Basic Rate (20%)</span>
                                            <span>£{(37700 * 0.20).toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between p-2 bg-red-50 rounded">
                                            <span>Higher Rate (40%)</span>
                                            <span>£{((taxableIncome - 37700) * 0.40).toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                                        </div>
                                    </>
                                )}
                                {taxableIncome > 112570 && (
                                    <>
                                        <div className="flex justify-between p-2 bg-orange-50 rounded">
                                            <span>Basic Rate (20%)</span>
                                            <span>£{(37700 * 0.20).toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between p-2 bg-red-50 rounded">
                                            <span>Higher Rate (40%)</span>
                                            <span>£{(74870 * 0.40).toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between p-2 bg-red-100 rounded">
                                            <span>Additional Rate (45%)</span>
                                            <span>£{((taxableIncome - 112570) * 0.45).toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                                        </div>
                                    </>
                                )}
                            </>
                        )}
                        <div className="flex justify-between p-3 bg-red-100 rounded font-semibold">
                            <span>Total Income Tax</span>
                            <span>£{estimatedTaxGBP.toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                        </div>
                    </div>
                </div>

                {/* Important Notes */}
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-semibold text-blue-800 mb-2">UK Tax Notes</h4>
                    <ul className="text-sm text-blue-700 space-y-1">
                        <li>• Rental income is subject to Income Tax, not Capital Gains Tax</li>
                        <li>• You can deduct allowable expenses (repairs, insurance, etc.)</li>
                        <li>• Property allowance of £1,000 may apply for small landlords</li>
                        <li>• Additional 3% Stamp Duty applies to additional properties</li>
                        <li>• Consider Property Income Record requirements</li>
                        <li>• Rates shown are for 2024/25 tax year</li>
                    </ul>
                </div>
            </CardContent>
        </Card>
    );
}