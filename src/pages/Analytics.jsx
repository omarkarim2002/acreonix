
import React, { useState, useEffect } from 'react';
import { Property } from "@/api/entities";
import { Transaction } from "@/api/entities";
import { User } from "@/api/entities";
import { PropertyShare } from "@/api/entities";
import { InvokeLLM } from '@/api/integrations';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Globe } from 'lucide-react';

import AnalyticsFilters from "../components/analytics/AnalyticsFilters";
import AIPrompt from "../components/analytics/AIPrompt";
import ChartRenderer from "../components/analytics/ChartRenderer";
import { processDataForCharts } from "../components/analytics/utils";

import { useCurrency } from "@/components/contexts/CurrencyContext";
import { convertCurrency, formatCurrency, CURRENCY_SYMBOLS } from "@/components/utils/currency";
import { CurrencyIcon } from '@/components/ui/CurrencyIcon';

export default function Analytics() {
  const [transactions, setTransactions] = useState([]);
  const [properties, setProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiGeneratedCharts, setAiGeneratedCharts] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    property: 'all',
    category: 'all',
  });
  
  const { globalCurrency } = useCurrency();
  const [selectedCurrency, setSelectedCurrency] = useState("");
  const effectiveCurrency = selectedCurrency || globalCurrency;

  useEffect(() => {
    loadData();
  }, []);
  
  const loadData = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const userEmail = user.email;

      const [allProperties, allTransactions, allShares] = await Promise.all([
        Property.list('-created_date'),
        Transaction.list('-date'),
        PropertyShare.list()
      ]);
      
      const ownProperties = allProperties.filter(p => p.created_by_user === userEmail);
      const acceptedShares = allShares.filter(s => s.shared_with_email === userEmail && s.status === 'accepted');
      const sharedPropertyIds = acceptedShares.map(s => s.property_id);
      const dashboardSharedProperties = allProperties.filter(p => {
        const share = acceptedShares.find(s => s.property_id === p.id);
        return sharedPropertyIds.includes(p.id) && share?.include_in_dashboard;
      });
      
      const userVisibleProperties = [...ownProperties, ...dashboardSharedProperties].filter((p, index, arr) => 
        arr.findIndex(prop => prop.id === p.id) === index
      );
      const userVisiblePropertyIds = userVisibleProperties.map(p => p.id);

      const userTransactions = allTransactions.filter(t => 
        userVisiblePropertyIds.includes(t.property_id) && t.created_by_user === userEmail
      );
      
      setProperties(userVisibleProperties);
      setTransactions(userTransactions);
    } catch (error) {
      console.error("Error loading analytics data:", error);
    }
    setIsLoading(false);
  };
  
  const convertToSelectedCurrency = (amount, fromCurrency) => {
    return convertCurrency(amount, fromCurrency, effectiveCurrency);
  };

  const getFilteredTransactions = () => {
    return transactions.filter(t => {
      const { startDate, endDate, property, category } = filters;
      const transDate = new Date(t.date);
      
      if (startDate && new Date(startDate) > transDate) return false;
      if (endDate && new Date(endDate) < transDate) return false;
      if (property !== 'all' && t.property_id !== property) return false;
      if (category !== 'all' && t.category !== category) return false;
      
      return true;
    });
  };

  const handleAIPrompt = async (prompt) => {
    setIsAiLoading(true);
    setAiGeneratedCharts(null);
    try {
      const filteredTransactions = getFilteredTransactions();
      
      const context = `
        You are a financial analyst for a property management app.
        The user wants to analyze their data for the period ${filters.startDate || 'all time'} to ${filters.endDate || 'all time'}.
        The analysis should be presented in ${effectiveCurrency}.
        Available data fields for transactions are: type ('income', 'expense'), category, amount, date, currency, property_id.
        Properties have an id and name.
        Transactions are linked to properties by property_id.
        Currency conversion is available to ${effectiveCurrency}.

        Based on the user prompt, generate a JSON object to configure charts.
        The JSON response should look like this:
        {
          "title": "AI Generated Analysis",
          "charts": [
            {
              "type": "bar" | "pie" | "line" | "stat",
              "title": "Chart Title",
              "dataKey": "property_name" | "month" | "category" | "type",
              "valueKey": "net_income" | "total_income" | "total_expenses" | "transaction_count"
            }
          ]
        }
        
        Choose the most appropriate chart type and keys based on the prompt.
        Keep it simple and focused on the filtered data available.
        Do NOT use 'owner_name' or 'manager_name' as dataKey.
      `;
      
      const response = await InvokeLLM({
        prompt: `${context}\n\nUser prompt: "${prompt}"`,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            charts: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  type: { type: "string", enum: ["bar", "pie", "line", "stat"] },
                  title: { type: "string" },
                  dataKey: { type: "string", enum: ["property_name", "month", "category", "type"] },
                  valueKey: { type: "string", enum: ["net_income", "total_income", "total_expenses", "transaction_count"] }
                },
                required: ["type", "title", "dataKey", "valueKey"]
              }
            }
          }
        }
      });
      
      if (response && response.charts) {
        const processedResponse = {
          ...response,
          charts: response.charts.map(chartConfig => ({
            ...chartConfig,
            data: processDataForCharts(filteredTransactions, properties, chartConfig, convertToSelectedCurrency, effectiveCurrency)
          }))
        };
        setAiGeneratedCharts(processedResponse);
      }

    } catch (error) {
      console.error("Error with AI prompt:", error);
      setAiGeneratedCharts({ 
        title: "Error", 
        charts: [{ 
          type: "stat", 
          title: "An error occurred while generating the analysis.", 
          data: [{ name: "Error", value: 0 }] 
        }] 
      });
    } finally {
      setIsAiLoading(false);
    }
  };
  
  const currencySymbol = CURRENCY_SYMBOLS[effectiveCurrency] || '$';

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
              Analytics Dashboard
            </h1>
            <p className="text-slate-600 font-medium">
              Use AI to analyze your financial data and generate insights.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-slate-500" />
            <Select
              value={selectedCurrency || globalCurrency}
              onValueChange={(value) => setSelectedCurrency(value === globalCurrency ? "" : value)}
            >
              <SelectTrigger className="w-32 bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD"><div className="flex items-center gap-2"><CurrencyIcon currency="USD" /> USD</div></SelectItem>
                <SelectItem value="GBP"><div className="flex items-center gap-2"><CurrencyIcon currency="GBP" /> GBP</div></SelectItem>
                <SelectItem value="EUR"><div className="flex items-center gap-2"><CurrencyIcon currency="EUR" /> EUR</div></SelectItem>
                <SelectItem value="AED"><div className="flex items-center gap-2"><CurrencyIcon currency="AED" /> AED</div></SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <AnalyticsFilters
          transactions={transactions}
          properties={properties}
          filters={filters}
          onFilterChange={setFilters}
          isLoading={isLoading}
        />
        
        <AIPrompt onPrompt={handleAIPrompt} isLoading={isAiLoading} />

        {isAiLoading && (
          <div className="text-center p-8">
            <p className="font-semibold text-slate-700">Generating insights with AI...</p>
            <div className="mt-4 animate-pulse rounded-lg bg-slate-200 h-64 w-full"></div>
          </div>
        )}

        {aiGeneratedCharts && (
          <ChartRenderer 
            title={aiGeneratedCharts.title} 
            charts={aiGeneratedCharts.charts} 
            currencySymbol={currencySymbol} 
          />
        )}
      </div>
    </div>
  );
}
