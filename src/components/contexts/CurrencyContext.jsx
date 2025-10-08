import React, { createContext, useContext, useState, useEffect } from 'react';

const CurrencyContext = createContext();

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};

export const CurrencyProvider = ({ children }) => {
  const [globalCurrency, setGlobalCurrency] = useState(() => {
    // Load from localStorage or default to USD
    return localStorage.getItem('acreonix_global_currency') || 'USD';
  });

  useEffect(() => {
    // Save to localStorage whenever global currency changes
    localStorage.setItem('acreonix_global_currency', globalCurrency);
  }, [globalCurrency]);

  const updateGlobalCurrency = (currency) => {
    setGlobalCurrency(currency);
  };

  return (
    <CurrencyContext.Provider value={{
      globalCurrency,
      updateGlobalCurrency
    }}>
      {children}
    </CurrencyContext.Provider>
  );
};