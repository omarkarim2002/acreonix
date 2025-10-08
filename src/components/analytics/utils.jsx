import { format } from 'date-fns';

// Removed `owners` and `managers` from the function signature as they are no longer used.
export const processDataForCharts = (transactions, properties, config, convertCurrency, selectedCurrency) => {
  const { dataKey, valueKey } = config;
  const aggregation = {};

  if (!transactions || !properties) return [];

  transactions.forEach(t => {
    const property = properties.find(p => p.id === t.property_id);
    if (!property) return;
    
    // Removed lookup for `owner` and `manager` which were causing the error.
    
    let key;
    switch(dataKey) {
        case 'property_name': key = property.name; break;
        // Removed cases for 'owner_name' and 'manager_name' as they are no longer supported.
        case 'month': key = format(new Date(t.date), 'yyyy-MM'); break;
        case 'category': key = t.category; break;
        case 'type': key = t.type; break; // Added missing 'type' case
        default: key = 'Overall';
    }

    if (!key) return;
    if (!aggregation[key]) {
      aggregation[key] = {
        name: key,
        total_income: 0,
        total_expenses: 0,
        transaction_count: 0
      };
    }
    
    const convertedAmount = convertCurrency ? convertCurrency(t.amount, t.currency) : t.amount;
    
    if (t.type === 'income') {
        aggregation[key].total_income += convertedAmount;
    } else {
        aggregation[key].total_expenses += convertedAmount;
    }
    aggregation[key].transaction_count += 1;
  });

  return Object.values(aggregation).map(item => {
    let value;
    switch(valueKey) {
        case 'total_income': value = item.total_income; break;
        case 'total_expenses': value = item.total_expenses; break;
        case 'net_income': value = item.total_income - item.total_expenses; break;
        case 'transaction_count': value = item.transaction_count; break;
        default: value = item.total_income - item.total_expenses;
    }
    return { name: item.name, value: Math.round(value) };
  }).sort((a, b) => b.value - a.value);
};