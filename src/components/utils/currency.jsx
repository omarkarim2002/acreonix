
// Currency utilities and constants
export const CURRENCY_SYMBOLS = {
  USD: '$',
  GBP: '£',
  EUR: '€',
  AED: 'د.إ'
};

export const CURRENCY_NAMES = {
  USD: 'US Dollar',
  GBP: 'British Pound',
  EUR: 'Euro',
  AED: 'UAE Dirham'
};

// Approximate exchange rates to USD (in a real app, these would be fetched from an API)
export const APPROX_RATES_TO_USD = {
  USD: 1,
  GBP: 1.25,
  EUR: 1.08,
  AED: 0.27
};

export const convertCurrency = (amount, fromCurrency, toCurrency) => {
  if (!fromCurrency || amount === undefined || amount === null) return 0;
  if (fromCurrency === toCurrency) return amount;
  
  const rateToUSD = APPROX_RATES_TO_USD[fromCurrency];
  if (rateToUSD === undefined) {
    console.warn(`Unknown 'fromCurrency': ${fromCurrency}. Assuming 1:1 conversion.`);
    return amount;
  }
  
  const amountInUSD = amount * rateToUSD;
  const targetRate = 1 / (APPROX_RATES_TO_USD[toCurrency] || 1);
  return amountInUSD * targetRate;
};

export const formatCurrency = (amount, currency = 'USD') => {
  if (amount === null || amount === undefined) return '';
  
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
  
  return formatter.format(amount);
};
