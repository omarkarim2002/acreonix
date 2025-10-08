
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Building2, Calendar, Users, ArrowRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { format, differenceInMonths, isBefore } from "date-fns";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import { useCurrency } from "@/components/contexts/CurrencyContext";
import { convertCurrency, formatCurrency } from "@/components/utils/currency";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";

const calculateMonthlyRecurringAmount = (amount, frequency, customMonths) => {
    if (!amount) return 0;
    switch (frequency) {
        case 'monthly': return amount;
        case 'quarterly': return amount / 3;
        case 'bi-annually': return amount / 6;
        case 'annually': return amount / 12;
        case 'custom': return amount / (customMonths || 1); // customMonths should be provided for 'custom' frequency
        default: return 0;
    }
};

const GoToPageButton = ({ pageName, pageTitle }) => (
    <DialogFooter className="pt-4 mt-4 border-t">
        <Link to={createPageUrl(pageName)}>
            <Button>
                Go to {pageTitle} Page <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
        </Link>
    </DialogFooter>
);

export default function InteractiveStatsCard({
  title,
  value,
  icon: Icon,
  gradient,
  trend,
  data,
  type,
  originalCurrency = "USD",
  selectedPeriod = "year_to_date", // Add selected period prop
  periodDates = { start: new Date(), end: new Date() } // Add period dates prop
}) {
  const { globalCurrency } = useCurrency();

  const getPeriodLabel = () => {
    switch (selectedPeriod) {
      case "current_month": return "Current Month";
      case "year_to_date": return "Year to Date";
      case "last_12_months": return "Last 12 Months";
      case "last_year": return "Last Year";
      default: return "Selected Period";
    }
  };

  const renderDetailedView = () => {
    const periodLabel = getPeriodLabel();
    const startDate = format(periodDates.start, 'MMM d, yyyy');
    const endDate = format(periodDates.end, 'MMM d, yyyy');

    switch (type) {
      case 'properties':
        return (
          <>
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 sticky top-0">
                <p className="text-sm font-medium text-blue-800">
                  📊 All properties in your portfolio
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  This shows all properties you own or manage, regardless of time period
                </p>
              </div>
              
              <div className="space-y-3 pt-2">
                {data.properties && data.properties.map ? data.properties.map((property) => {
                  const convertedRent = convertCurrency(property.annual_rent || 0, property.currency || originalCurrency, globalCurrency);
                  return (
                    <div key={property.id} className="p-3 bg-slate-50 rounded-lg border">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-slate-800">{property.name}</h4>
                          <p className="text-sm text-slate-600">{property.address}</p>
                          <div className="flex gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {property.property_type}
                            </Badge>
                            <Badge variant="outline" className={`text-xs ${
                              property.status === 'occupied'
                                ? 'bg-green-100 text-green-800'
                                : property.status === 'vacant'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {property.status}
                            </Badge>
                            <Badge variant="outline" className={`text-xs ${
                              property.ownership_type === 'owned'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-purple-100 text-purple-800'
                            }`}>
                              {property.ownership_type}
                            </Badge>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <CurrencyIcon currency={globalCurrency} className="w-4 h-4 text-green-600" />
                            <p className="font-bold text-green-600">
                              {formatCurrency(convertedRent, globalCurrency)}
                            </p>
                          </div>
                          <p className="text-xs text-slate-500">per year</p>
                        </div>
                      </div>
                      {data.owners && (
                        <p className="text-xs text-slate-500 mt-2">
                          Owner: {data.owners.find(o => o.id === property.owner_id)?.name || 'Unknown'}
                        </p>
                      )}
                    </div>
                  );
                }) : (
                  <p className="text-center text-slate-500 py-4">No properties available</p>
                )}
              </div>
            </div>
            <GoToPageButton pageName="Properties" pageTitle="Properties" />
          </>
        );

      case 'expected_income':
        return (
          <>
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 sticky top-0">
                <p className="text-sm font-medium text-purple-800">
                  📈 Expected Income - {periodLabel} ({startDate} to {endDate})
                </p>
                <p className="text-xs text-purple-600 mt-1">
                  Calculated from annual rent of owned properties, prorated for the selected period
                </p>
              </div>
              
              <div className="space-y-3 pt-2">
                {data.properties && data.properties.map ? data.properties.map((property) => {
                  const annualRent = property.annual_rent || 0;
                  const convertedAnnualRent = convertCurrency(annualRent, property.currency || originalCurrency, globalCurrency);
                  const monthlyRent = convertedAnnualRent / 12;
                  const periodIncome = monthlyRent * (data.monthsInPeriod || 0);

                  return (
                    <div key={property.id} className="p-3 bg-slate-50 rounded-lg border">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-slate-800">{property.name}</h4>
                          <p className="text-sm text-slate-600">{property.address}</p>
                          <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                            <CurrencyIcon currency={globalCurrency} className="w-3 h-3" />
                            <span>{formatCurrency(monthlyRent, globalCurrency)}/month × {(data.monthsInPeriod || 0).toFixed(1)} months</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <CurrencyIcon currency={globalCurrency} className="w-4 h-4 text-purple-600" />
                            <p className="font-bold text-purple-600">
                              {formatCurrency(periodIncome, globalCurrency)}
                            </p>
                          </div>
                          <p className="text-xs text-slate-500">for period</p>
                        </div>
                      </div>
                    </div>
                  );
                }) : (
                  <p className="text-center text-slate-500 py-4">No owned properties found</p>
                )}
              </div>
            </div>
            <GoToPageButton pageName="Properties" pageTitle="Properties" />
          </>
        );

      case 'actual_income': {
        const completedIncomeTransactions = (data.incomeTransactions || []).filter(t => t.status === 'completed');
        
        return (
          <>
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 sticky top-0">
                <p className="text-sm font-medium text-green-800">
                  💰 Actual Income - {periodLabel} ({startDate} to {endDate})
                </p>
                <p className="text-xs text-green-600 mt-1">
                  Only showing completed/received income transactions from the selected period
                </p>
              </div>
              
              <div className="space-y-3 pt-2">
                {completedIncomeTransactions.length > 0 ? completedIncomeTransactions.map((transaction) => {
                  const property = (data.properties || []).find(p => p.id === transaction.property_id);
                  const convertedAmount = convertCurrency(transaction.amount || 0, transaction.currency || originalCurrency, globalCurrency);
                  return (
                    <div key={transaction.id} className="p-3 bg-slate-50 rounded-lg border">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-slate-800">{transaction.description}</h4>
                          <p className="text-sm text-slate-600">{property?.name || 'Unknown Property'}</p>
                          <p className="text-xs text-slate-500 mt-1">
                            {format(new Date(transaction.date), 'MMM d, yyyy')} • Status: {transaction.status}
                          </p>
                          <Badge variant="outline" className="text-xs mt-1">
                            {transaction.category?.replace(/_/g, ' ')}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <CurrencyIcon currency={globalCurrency} className="w-4 h-4 text-green-600" />
                            <p className="font-bold text-green-600">
                              {formatCurrency(convertedAmount, globalCurrency)}
                            </p>
                          </div>
                          <p className="text-xs text-slate-500">{transaction.currency}</p>
                        </div>
                      </div>
                    </div>
                  );
                }) : (
                  <p className="text-center text-slate-500 py-4">No completed income transactions in this period</p>
                )}
              </div>
            </div>
            <GoToPageButton pageName="Transactions" pageTitle="Transactions" />
          </>
        );
      }

      case 'expenses': {
        const completedExpenseTransactions = (data.expenseTransactions || []).filter(t => t.status === 'completed');
        
        return (
          <>
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 sticky top-0">
                <p className="text-sm font-medium text-red-800">
                  💸 Total Expenses - {periodLabel} ({startDate} to {endDate})
                </p>
                <p className="text-xs text-red-600 mt-1">
                  Only showing completed expense transactions from the selected period
                </p>
              </div>
              
              <div className="space-y-3 pt-2">
                {completedExpenseTransactions.length > 0 ? completedExpenseTransactions.map((transaction) => {
                  const property = (data.properties || []).find(p => p.id === transaction.property_id);
                  const convertedAmount = convertCurrency(transaction.amount || 0, transaction.currency || originalCurrency, globalCurrency);
                  return (
                    <div key={transaction.id} className="p-3 bg-slate-50 rounded-lg border">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-slate-800">{transaction.description}</h4>
                          <p className="text-sm text-slate-600">{property?.name || 'Unknown Property'}</p>
                          <p className="text-xs text-slate-500 mt-1">
                            {format(new Date(transaction.date), 'MMM d, yyyy')} • Status: {transaction.status}
                          </p>
                          <Badge variant="outline" className="text-xs mt-1">
                            {transaction.category?.replace(/_/g, ' ')}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <CurrencyIcon currency={globalCurrency} className="w-4 h-4 text-red-600" />
                            <p className="font-bold text-red-600">
                              {formatCurrency(convertedAmount, globalCurrency)}
                            </p>
                          </div>
                          <p className="text-xs text-slate-500">{transaction.currency}</p>
                        </div>
                      </div>
                    </div>
                  );
                }) : (
                  <p className="text-center text-slate-500 py-4">No completed expense transactions in this period</p>
                )}
              </div>
            </div>
            <GoToPageButton pageName="Transactions" pageTitle="Transactions" />
          </>
        );
      }

      case 'management_fees':
        return (
          <>
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 sticky top-0">
                <p className="text-sm font-medium text-amber-800">
                  🏢 Expected Management Income - {periodLabel} ({startDate} to {endDate})
                </p>
                <p className="text-xs text-amber-600 mt-1">
                  Estimated management income based on property fee structures for the selected period
                </p>
              </div>
              
              <div className="space-y-3 pt-2">
                {data.properties && data.properties.length > 0 ? data.properties.map((property) => {
                  const fee = (data.managementFees || []).find(f => f.property_id === property.id);
                  if (!fee) return null;

                  const convertedPropertyRent = convertCurrency(property.annual_rent || 0, property.currency || originalCurrency, globalCurrency);
                  const monthlyRent = convertedPropertyRent / 12;
                  const convertedFixedAmount = convertCurrency(fee.fixed_amount || 0, fee.currency || originalCurrency, globalCurrency);

                  const monthlyFee = fee.fee_type === 'percentage'
                    ? monthlyRent * (fee.fee_percentage / 100)
                    : convertedFixedAmount;
                  const periodFee = monthlyFee * (data.monthsInPeriod || 0);

                  return (
                    <div key={property.id} className="p-3 bg-slate-50 rounded-lg border">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-slate-800">{property.name}</h4>
                          <p className="text-sm text-slate-600">{property.address}</p>
                          <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                            {fee.fee_type === 'percentage'
                              ? (
                                <>
                                  <span>{fee.fee_percentage}% of</span>
                                  <CurrencyIcon currency={globalCurrency} className="w-3 h-3" />
                                  <span>{formatCurrency(monthlyRent, globalCurrency)}/month</span>
                                </>
                              )
                              : (
                                <>
                                  <span>Fixed</span>
                                  <CurrencyIcon currency={globalCurrency} className="w-3 h-3" />
                                  <span>{formatCurrency(convertedFixedAmount, globalCurrency)}/month</span>
                                </>
                              )
                            }
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <CurrencyIcon currency={globalCurrency} className="w-4 h-4 text-amber-600" />
                            <p className="font-bold text-amber-600">
                              {formatCurrency(periodFee, globalCurrency)}
                            </p>
                          </div>
                          <p className="text-xs text-slate-500">for period</p>
                        </div>
                      </div>
                    </div>
                  );
                }).filter(Boolean) : (
                  <p className="text-center text-slate-500 py-4">No managed properties with fee structures found</p>
                )}
              </div>
            </div>
            <GoToPageButton pageName="PropertyManager" pageTitle="Manager Dashboard" />
          </>
        );

      case 'outstanding': {
        const convertedExpectedIncome = convertCurrency(data.expectedIncome, originalCurrency, globalCurrency);
        const convertedActualIncome = convertCurrency(data.actualIncome, originalCurrency, globalCurrency);

        return (
          <>
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <p className="text-sm font-medium text-orange-800">
                  ⚠️ Outstanding Amount - {periodLabel} ({startDate} to {endDate})
                </p>
                <p className="text-xs text-orange-600 mt-1">
                  Difference between expected and actual completed income (Expected - Actual)
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <p className="text-sm font-medium text-purple-700">Expected Income</p>
                  <p className="text-lg font-bold text-purple-900 flex items-center gap-1">
                    <CurrencyIcon currency={globalCurrency} className="w-5 h-5 text-purple-900" />
                    {formatCurrency(convertedExpectedIncome, globalCurrency)}
                  </p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm font-medium text-green-700">Actual Income</p>
                  <p className="text-lg font-bold text-green-900 flex items-center gap-1">
                    <CurrencyIcon currency={globalCurrency} className="w-5 h-5 text-green-900" />
                    {formatCurrency(convertedActualIncome, globalCurrency)}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {data.properties && data.properties.map ? data.properties.map((property) => {
                  const annualRent = property.annual_rent || 0;
                  const convertedAnnualRent = convertCurrency(annualRent, property.currency || originalCurrency, globalCurrency);
                  const monthlyRent = convertedAnnualRent / 12;
                  const expectedFromProperty = monthlyRent * (data.monthsInPeriod || 0);
                  
                  const actualFromProperty = (data.incomeTransactions || [])
                    .filter(t => t.property_id === property.id && t.status === 'completed')
                    .reduce((sum, t) => sum + convertCurrency(t.amount || 0, t.currency || originalCurrency, globalCurrency), 0);
                  
                  const outstandingFromProperty = Math.max(0, expectedFromProperty - actualFromProperty);

                  if (outstandingFromProperty <= 0) return null;

                  return (
                    <div key={property.id} className="p-3 bg-red-50 rounded-lg border border-red-200">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-slate-800">{property.name}</h4>
                          <p className="text-sm text-slate-600">{property.address}</p>
                          <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                            <span>Expected:</span>
                            <CurrencyIcon currency={globalCurrency} className="w-3 h-3" />
                            <span>{formatCurrency(expectedFromProperty, globalCurrency)}</span>
                            <span>| Received:</span>
                            <CurrencyIcon currency={globalCurrency} className="w-3 h-3" />
                            <span>{formatCurrency(actualFromProperty, globalCurrency)}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <CurrencyIcon currency={globalCurrency} className="w-4 h-4 text-red-600" />
                            <p className="font-bold text-red-600">
                              {formatCurrency(outstandingFromProperty, globalCurrency)}
                            </p>
                          </div>
                          <p className="text-xs text-slate-500">outstanding</p>
                        </div>
                      </div>
                    </div>
                  );
                }).filter(Boolean) : null}
              </div>
            </div>
            <GoToPageButton pageName="Reports" pageTitle="Reports" />
          </>
        );
      }
      
      case 'forecasted_income':
        return (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            <div className="text-sm text-slate-600 mb-4">
              Projected income from active leases within the forecast period.
            </div>
            {data.leases.map((lease) => {
              const property = data.properties.find(p => p.id === lease.property_id);
              let monthlyRent = 0;
              if (lease.rent_frequency === 'monthly') monthlyRent = lease.rent_amount || 0;
              else if (lease.rent_frequency === 'quarterly') monthlyRent = (lease.rent_amount || 0) / 3;
              else if (lease.rent_frequency === 'bi-annually') monthlyRent = (lease.rent_amount || 0) / 6;
              else if (lease.rent_frequency === 'annually') monthlyRent = (lease.rent_amount || 0) / 12;

              const leaseEndDate = new Date(lease.lease_end_date);
              const forecastEndDate = new Date(data.forecastEndDate); // Ensure date object
              const effectiveEndDate = isBefore(leaseEndDate, forecastEndDate) ? leaseEndDate : forecastEndDate;
              const monthsActive = Math.max(0, differenceInMonths(effectiveEndDate, new Date(lease.lease_start_date))); // Calculate months from lease start to effective end

              const convertedRent = convertCurrency(monthlyRent, lease.currency || originalCurrency, globalCurrency);
              const periodIncome = convertedRent * monthsActive;

              return (
                <div key={lease.id} className="p-3 bg-slate-50 rounded-lg border">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-slate-800">{property?.name || 'Unknown Property'}</h4>
                      <p className="text-sm text-slate-600">Lease ends {format(leaseEndDate, 'MMM d, yyyy')}</p>
                      <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                        <CurrencyIcon currency={globalCurrency} className="w-3 h-3" />
                        <span>{formatCurrency(convertedRent, globalCurrency)}/month × {monthsActive.toFixed(1)} months</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <CurrencyIcon currency={globalCurrency} className="w-4 h-4 text-green-600" />
                        <p className="font-bold text-green-600">
                          {formatCurrency(periodIncome, globalCurrency)}
                        </p>
                      </div>
                      <p className="text-xs text-slate-500">for period</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        );
        
      case 'forecasted_expenses':
        return (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            <div className="text-sm text-slate-600 mb-4">
              Projected recurring expenses (service charges, ground rent) for the forecast period.
            </div>
            {data.properties.map((property) => {
              const monthlyServiceCharge = calculateMonthlyRecurringAmount(property.service_charge_amount, property.service_charge_frequency, property.service_charge_custom_months);
              const monthlyGroundRent = calculateMonthlyRecurringAmount(property.ground_rent_amount, property.ground_rent_frequency, property.ground_rent_custom_months);
              
              if (monthlyServiceCharge === 0 && monthlyGroundRent === 0) return null;

              const convertedServiceCharge = convertCurrency(monthlyServiceCharge, property.currency || originalCurrency, globalCurrency);
              const convertedGroundRent = convertCurrency(monthlyGroundRent, property.currency || originalCurrency, globalCurrency);

              const periodExpense = (convertedServiceCharge + convertedGroundRent) * data.monthsInForecast;

              return (
                <div key={property.id} className="p-3 bg-slate-50 rounded-lg border">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-slate-800">{property.name}</h4>
                      {convertedServiceCharge > 0 && <p className="text-sm text-slate-600">Service Charge: {formatCurrency(convertedServiceCharge, globalCurrency)}/mo</p>}
                      {convertedGroundRent > 0 && <p className="text-sm text-slate-600">Ground Rent: {formatCurrency(convertedGroundRent, globalCurrency)}/mo</p>}
                    </div>
                    <div className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <CurrencyIcon currency={globalCurrency} className="w-4 h-4 text-red-600" />
                        <p className="font-bold text-red-600">
                          {formatCurrency(periodExpense, globalCurrency)}
                        </p>
                      </div>
                      <p className="text-xs text-slate-500">for period</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        );

      case 'forecasted_net':
        const convertedIncome = convertCurrency(data.income, originalCurrency, globalCurrency);
        const convertedExpenses = convertCurrency(data.expenses, originalCurrency, globalCurrency);
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm font-medium text-green-700">Forecasted Income</p>
                <p className="text-xl font-bold text-green-800">{formatCurrency(convertedIncome, globalCurrency)}</p>
              </div>
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm font-medium text-red-700">Forecasted Expenses</p>
                <p className="text-xl font-bold text-red-800">{formatCurrency(convertedExpenses, globalCurrency)}</p>
              </div>
            </div>
            <p className="text-sm text-center text-slate-500">Net income is the difference between projected income from active leases and projected recurring expenses.</p>
          </div>
        );
        
      case 'active_leases': {
        const expiring = data.expiringLeases || [];
        const nonExpiring = (data.leases || []).filter(lease => !expiring.some(exp => exp.id === lease.id));

        const getTenantName = (tenantId) => {
          if (!data.tenants) return "Unknown Tenant";
          const tenant = data.tenants.find(t => t.id === tenantId);
          return tenant ? tenant.name : "Unknown Tenant";
        };

        return (
          <>
            <div className="space-y-6 max-h-96 overflow-y-auto pr-2">
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 sticky top-0">
                <p className="text-sm font-medium text-purple-800">
                   lease details for the forecast period.
                </p>
                <p className="text-xs text-purple-600 mt-1">
                  Leases expiring within this period are highlighted for your attention.
                </p>
              </div>

              <div className="pt-2">
                <h4 className="font-semibold text-slate-800 mb-2">
                  Expiring Leases ({expiring.length})
                </h4>
                {expiring.length > 0 ? (
                  <div className="space-y-2">
                    {expiring.map((lease) => {
                      const property = (data.properties || []).find(p => p.id === lease.property_id);
                      return (
                        <div key={lease.id} className="p-3 rounded-lg border bg-amber-50 border-amber-200">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-semibold text-slate-800">{property?.name || 'Unknown Property'}</h4>
                              <p className="text-sm text-slate-600">Tenant: {getTenantName(lease.tenant_id)}</p>
                              <p className="text-xs text-slate-500 mt-1">
                                Ends: {format(new Date(lease.lease_end_date), 'MMM d, yyyy')}
                              </p>
                            </div>
                            <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-300">Expiring</Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 text-center py-4">No leases expiring in this period.</p>
                )}
              </div>

              <div>
                <h4 className="font-semibold text-slate-800 mb-2">
                  Other Active Leases ({nonExpiring.length})
                </h4>
                {nonExpiring.length > 0 ? (
                  <div className="space-y-2">
                    {nonExpiring.map((lease) => {
                      const property = (data.properties || []).find(p => p.id === lease.property_id);
                      return (
                        <div key={lease.id} className="p-3 rounded-lg border bg-slate-50 border-slate-200">
                          <h4 className="font-semibold text-slate-800">{property?.name || 'Unknown Property'}</h4>
                          <p className="text-sm text-slate-600">Tenant: {getTenantName(lease.tenant_id)}</p>
                          <p className="text-xs text-slate-500 mt-1">
                            Ends: {format(new Date(lease.lease_end_date), 'MMM d, yyyy')}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 text-center py-4">No other active leases.</p>
                )}
              </div>
            </div>
            <GoToPageButton pageName="LeaseManagement" pageTitle="Lease Management" />
          </>
        );
      }
        
      case 'forecasted_management':
        return (
            <div className="space-y-3 max-h-96 overflow-y-auto">
                {/* Detailed view implementation needed */}
                <p className="text-center text-slate-500 py-4">Detailed breakdown for forecasted management fees coming soon.</p>
            </div>
        );
        
      case 'forecast_period':
        return (
            <div className="space-y-4 text-center">
                <h4 className="font-semibold text-slate-800">Forecast Period</h4>
                <p className="text-lg text-slate-600">
                    From: <span className="font-medium text-slate-900">{format(new Date(data.startDate), 'PPP')}</span>
                </p>
                <p className="text-lg text-slate-600">
                    To: <span className="font-medium text-slate-900">{format(new Date(data.endDate), 'PPP')}</span>
                </p>
                <p className="text-2xl font-bold text-blue-600">{data.monthsInForecast} Months Total</p>
            </div>
        );

      default:
        return <p>No detailed data available for this metric.</p>;
    }
  };

  // Ensure value is displayed correctly - convert objects to strings if needed
  const displayValue = typeof value === 'object' ? JSON.stringify(value) : value;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Card className="relative overflow-hidden bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer hover:border-slate-300">
          <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${gradient} opacity-10 rounded-full transform translate-x-8 -translate-y-8`} />

          <CardContent className="p-6 relative">
            <div className="flex justify-between items-start mb-4">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
                  {title}
                </p>
                <p className="text-3xl font-bold text-slate-800">
                  {displayValue}
                </p>
              </div>
              <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} shadow-lg`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
            </div>

            {trend && (
              <div className="flex items-center gap-2 mt-4">
                <TrendingUp className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium text-slate-600">{trend}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl flex flex-col max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className={`p-2 rounded-lg bg-gradient-to-br ${gradient} text-white`}>
              <Icon className="w-5 h-5" />
            </div>
            <span>{title} - Detailed Breakdown</span>
          </DialogTitle>
          <DialogDescription>
            A detailed view of the data contributing to this metric.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-grow overflow-y-auto -mr-6 pr-6">
          {renderDetailedView()}
        </div>
      </DialogContent>
    </Dialog>
  );
}
