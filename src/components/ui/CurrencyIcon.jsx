import React from 'react';
import { DollarSign, PoundSterling, Euro } from 'lucide-react';

export const CurrencyIcon = ({ currency, className = "w-4 h-4" }) => {
  switch (currency) {
    case 'USD':
      return <DollarSign className={className} />;
    case 'GBP':
      return <PoundSterling className={className} />;
    case 'EUR':
      return <Euro className={className} />;
    case 'AED':
      // For AED, we'll use a custom styled text icon since Lucide doesn't have one
      return (
        <span className={`inline-flex items-center justify-center font-bold text-current ${className.includes('w-4') ? 'text-sm' : 'text-base'}`}>
          د.إ
        </span>
      );
    default:
      return <DollarSign className={className} />;
  }
};