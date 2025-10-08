
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Globe } from "lucide-react";

const taxRateInfo = {
  'United Kingdom': {
    brackets: [
      { range: '£0 - £12,570', rate: '0% (Allowance)' },
      { range: '£12,571 - £50,270', rate: '20% (Basic)' },
      { range: '£50,271 - £125,140', rate: '40% (Higher)' },
      { range: 'Over £125,140', rate: '45% (Additional)' }
    ],
    notes: 'Based on Personal Allowance for 2023/24. Different rules may apply.'
  },
  'United States': {
    brackets: [
      { range: '$0 - $11,000', rate: '10%' },
      { range: '$11,001 - $44,725', rate: '12%' },
      { range: '$44,726 - $95,375', rate: '22%' },
      { range: 'Over $95,375', rate: '24%+' }
    ],
    notes: 'Simplified federal rates for a single filer. State taxes may apply.'
  },
  'United Arab Emirates': {
    brackets: [
        { range: 'All Income', rate: '0%' }
    ],
    notes: 'The UAE does not currently levy a federal income tax on individuals.'
  },
  'Canada': {
    brackets: [
      { range: 'CAD $0 - $35,000', rate: '20%' },
      { range: 'CAD $35,001 - $70,000', rate: '26%' },
      { range: 'CAD $70,001+', rate: '33%' }
    ],
    notes: 'Federal rates. Provincial taxes additional.'
  },
  'Australia': {
    brackets: [
      { range: 'AUD $0 - $25,000', rate: '19%' },
      { range: 'AUD $25,001 - $50,000', rate: '25%' },
      { range: 'AUD $50,001+', rate: '30%' }
    ],
    notes: 'Rental income included in personal income.'
  }
};

export default function CountryTaxRates({ selectedCountry }) {
  const countryInfo = taxRateInfo[selectedCountry];

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-800">
          <Globe className="w-5 h-5 text-slate-600" />
          Tax Rates - {selectedCountry || 'Select Country'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {countryInfo ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-700">Tax Brackets</h4>
              {countryInfo.brackets.map((bracket, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-slate-50 rounded">
                  <span className="text-sm text-slate-600">{bracket.range}</span>
                  <span className="font-semibold text-slate-800">{bracket.rate}</span>
                </div>
              ))}
            </div>
            
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> {countryInfo.notes}
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500">
            <Globe className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p>Select a property owner to view tax rates</p>
          </div>
        )}
        
        <div className="mt-6 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-xs text-amber-800">
            <strong>Disclaimer:</strong> These are simplified estimates. Always consult with a qualified tax professional for accurate tax advice.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
