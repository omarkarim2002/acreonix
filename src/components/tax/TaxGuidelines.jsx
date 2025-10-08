import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, ExternalLink, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TaxGuidelines({ selectedCountry }) {
    const uaeGuidelines = {
        title: "UAE Tax Guidelines for Property Income",
        overview: "The UAE does not impose personal income tax on rental income for individuals. However, corporate entities may be subject to corporate tax.",
        keyPoints: [
            "No personal income tax on rental income for UAE residents and non-residents",
            "Corporate tax of 9% applies to business profits above AED 375,000",
            "VAT may apply at 5% for commercial property rentals",
            "Property registration fees and municipality fees may apply",
            "Free zones may have different regulations"
        ],
        allowableExpenses: [
            "Property maintenance and repairs",
            "Property management fees",
            "Insurance premiums",
            "Municipality fees and service charges",
            "Marketing and advertising costs"
        ],
        importantNotes: [
            "Keep detailed records of all rental income and expenses",
            "Understand the difference between personal and corporate taxation",
            "Consider VAT registration if annual turnover exceeds AED 375,000",
            "Consult with UAE tax advisors for complex situations"
        ],
        resources: [
            { title: "Federal Tax Authority (FTA)", url: "https://tax.gov.ae/" },
            { title: "UAE Corporate Tax Law", url: "https://tax.gov.ae/en/corporate.tax" },
            { title: "VAT Guidelines", url: "https://tax.gov.ae/en/vat" }
        ]
    };

    const ukGuidelines = {
        title: "UK Tax Guidelines for Property Income",
        overview: "Rental income in the UK is subject to Income Tax. You must declare rental income on your Self Assessment tax return and can deduct allowable expenses.",
        keyPoints: [
            "Rental income is taxed as property income, not employment income",
            "Income Tax rates: 20% (basic), 40% (higher), 45% (additional)",
            "Personal allowance of £12,570 applies to total income",
            "Property allowance of £1,000 for small-scale landlords",
            "Wear and tear allowance replaced by actual costs"
        ],
        allowableExpenses: [
            "Letting agent fees and property management costs",
            "Maintenance and repairs (not improvements)",
            "Insurance premiums",
            "Safety certificates (gas, electrical, energy performance)",
            "Accountancy fees",
            "Legal fees for tenancy matters",
            "Advertising for tenants",
            "Ground rent and service charges"
        ],
        importantNotes: [
            "Register for Self Assessment if total income exceeds £100,000",
            "Keep records for at least 5 years after the tax year",
            "Consider incorporation for higher rate taxpayers",
            "Mortgage interest relief is restricted to basic rate",
            "Capital Gains Tax may apply when selling properties"
        ],
        resources: [
            { title: "HMRC Property Income Guidance", url: "https://www.gov.uk/renting-out-a-property" },
            { title: "Self Assessment Registration", url: "https://www.gov.uk/register-for-self-assessment" },
            { title: "Property Allowance Information", url: "https://www.gov.uk/guidance/tax-free-allowances-on-property-and-trading-income" }
        ]
    };

    const guidelines = selectedCountry === 'UAE' ? uaeGuidelines : ukGuidelines;

    return (
        <div className="space-y-8">
            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-800">
                        <BookOpen className="w-5 h-5 text-slate-600" />
                        {guidelines.title}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <h3 className="font-semibold text-blue-800 mb-2">Overview</h3>
                        <p className="text-blue-700 text-sm">{guidelines.overview}</p>
                    </div>

                    <div>
                        <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                            Key Tax Points
                        </h3>
                        <ul className="space-y-2">
                            {guidelines.keyPoints.map((point, index) => (
                                <li key={index} className="flex items-start gap-2 text-sm text-slate-600">
                                    <div className="w-2 h-2 bg-slate-400 rounded-full mt-2 flex-shrink-0"></div>
                                    <span>{point}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                            Allowable Expenses
                        </h3>
                        <div className="grid md:grid-cols-2 gap-4">
                            {guidelines.allowableExpenses.map((expense, index) => (
                                <div key={index} className="flex items-start gap-2 text-sm text-slate-600 p-2 bg-green-50 rounded">
                                    <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                                    <span>{expense}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-600" />
                            Important Considerations
                        </h3>
                        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                            <ul className="space-y-2">
                                {guidelines.importantNotes.map((note, index) => (
                                    <li key={index} className="flex items-start gap-2 text-sm text-amber-700">
                                        <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                                        <span>{note}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-800">
                        <ExternalLink className="w-5 h-5 text-slate-600" />
                        Official Resources
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4">
                        {guidelines.resources.map((resource, index) => (
                            <div key={index} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                                <div>
                                    <h4 className="font-medium text-slate-800">{resource.title}</h4>
                                    <p className="text-sm text-slate-500 truncate">{resource.url}</p>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => window.open(resource.url, '_blank')}
                                    className="flex items-center gap-2"
                                >
                                    Visit
                                    <ExternalLink className="w-3 h-3" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-red-50 to-orange-50 border-red-200 shadow-lg">
                <CardContent className="p-6">
                    <div className="flex items-start gap-3">
                        <AlertTriangle className="w-6 h-6 text-red-600 mt-1 flex-shrink-0" />
                        <div>
                            <h3 className="font-semibold text-red-800 mb-2">Professional Advice Recommended</h3>
                            <p className="text-red-700 text-sm mb-4">
                                Tax laws are complex and subject to change. This calculator provides estimates based on general rules. 
                                For accurate advice specific to your situation, including complex property structures, multiple jurisdictions, 
                                or significant rental income, please consult with a qualified tax advisor or chartered accountant.
                            </p>
                            <p className="text-xs text-red-600">
                                Last updated: January 2024. Tax rates and thresholds may change with new legislation.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}