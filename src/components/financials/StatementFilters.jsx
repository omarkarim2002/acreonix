import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Globe, Calendar, Filter, Users, Building2, BarChart3, Loader2 } from 'lucide-react';
import { CurrencyIcon } from '@/components/ui/CurrencyIcon';
import { MultiSelect } from '@/components/ui/MultiSelect';
import { Badge } from '@/components/ui/badge';

export default function StatementFilters({ 
  filters, 
  setFilters, 
  properties = [], 
  tenants = [], 
  globalCurrency, 
  onGenerate,
  isLoading = false 
}) {
  
  const propertyOptions = properties.map(p => ({ value: p.id, label: p.name }));
  const tenantOptions = tenants.map(t => ({ value: t.id, label: t.name }));

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const getSourceDescription = () => {
    switch (filters.source) {
      case 'all':
        return 'Include all transactions from all properties in your portfolio';
      case 'personal':
        return 'Only include transactions from properties you own directly';
      case 'managed':
        return 'Only include transactions from properties you manage for others';
      case 'custom':
        return 'Select specific properties and/or tenants for your report';
      default:
        return '';
    }
  };

  const getSelectedSummary = () => {
    if (filters.source === 'custom') {
      const selectedProperties = filters.properties.length;
      const selectedTenants = filters.tenants.length;
      if (selectedProperties === 0 && selectedTenants === 0) {
        return 'No specific selection - showing all transactions';
      }
      const parts = [];
      if (selectedProperties > 0) parts.push(`${selectedProperties} ${selectedProperties === 1 ? 'property' : 'properties'}`);
      if (selectedTenants > 0) parts.push(`${selectedTenants} ${selectedTenants === 1 ? 'tenant' : 'tenants'}`);
      return `Selected: ${parts.join(' and ')}`;
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Step 1: Data Source Selection */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
          <Filter className="w-5 h-5 text-slate-600" />
          <h3 className="text-lg font-semibold text-slate-800">Step 1: Choose Data Source</h3>
        </div>
        
        <RadioGroup
          value={filters.source}
          onValueChange={(value) => handleFilterChange('source', value)}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div className="space-y-3">
            <Label className="flex items-center space-x-3 p-4 border-2 border-slate-200 rounded-lg cursor-pointer hover:border-slate-300 transition-colors">
              <RadioGroupItem value="all" id="all" />
              <div className="flex-1">
                <div className="font-medium text-slate-800">All Transactions</div>
                <div className="text-sm text-slate-500">Complete portfolio overview</div>
              </div>
            </Label>
            
            <Label className="flex items-center space-x-3 p-4 border-2 border-slate-200 rounded-lg cursor-pointer hover:border-slate-300 transition-colors">
              <RadioGroupItem value="personal" id="personal" />
              <div className="flex-1">
                <div className="font-medium text-slate-800">Personal Portfolio</div>
                <div className="text-sm text-slate-500">Properties you own directly</div>
              </div>
            </Label>
          </div>
          
          <div className="space-y-3">
            <Label className="flex items-center space-x-3 p-4 border-2 border-slate-200 rounded-lg cursor-pointer hover:border-slate-300 transition-colors">
              <RadioGroupItem value="managed" id="managed" />
              <div className="flex-1">
                <div className="font-medium text-slate-800">Managed Portfolio</div>
                <div className="text-sm text-slate-500">Properties you manage for others</div>
              </div>
            </Label>
            
            <Label className="flex items-center space-x-3 p-4 border-2 border-slate-200 rounded-lg cursor-pointer hover:border-slate-300 transition-colors">
              <RadioGroupItem value="custom" id="custom" />
              <div className="flex-1">
                <div className="font-medium text-slate-800">Custom Selection</div>
                <div className="text-sm text-slate-500">Choose specific properties/tenants</div>
              </div>
            </Label>
          </div>
        </RadioGroup>
        
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
          <p className="text-sm text-slate-600">{getSourceDescription()}</p>
          {getSelectedSummary() && (
            <Badge variant="outline" className="mt-2">
              {getSelectedSummary()}
            </Badge>
          )}
        </div>
      </div>

      {/* Step 2: Custom Selection (only shown when 'custom' is selected) */}
      {filters.source === 'custom' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
            <Users className="w-5 h-5 text-slate-600" />
            <h3 className="text-lg font-semibold text-slate-800">Step 2: Select Properties & Tenants</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="font-medium text-slate-700 flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                Properties
              </Label>
              <MultiSelect
                options={propertyOptions}
                selected={filters.properties}
                onChange={(selected) => handleFilterChange('properties', selected)}
                placeholder="Select properties..."
                className="w-full"
              />
              <p className="text-xs text-slate-500">Choose specific properties to include in the report</p>
            </div>
            
            <div className="space-y-2">
              <Label className="font-medium text-slate-700 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Tenants
              </Label>
              <MultiSelect
                options={tenantOptions}
                selected={filters.tenants}
                onChange={(selected) => handleFilterChange('tenants', selected)}
                placeholder="Select tenants..."
                className="w-full"
              />
              <p className="text-xs text-slate-500">Choose specific tenants to include in the report</p>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Period & Currency */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
          <Calendar className="w-5 h-5 text-slate-600" />
          <h3 className="text-lg font-semibold text-slate-800">Step 3: Set Period & Currency</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-slate-700">Start Date</Label>
            <Input 
              type="date" 
              value={filters.startDate} 
              onChange={e => handleFilterChange('startDate', e.target.value)}
              className="w-full"
            />
          </div>
          
          <div className="space-y-2">
            <Label className="text-sm font-medium text-slate-700">End Date</Label>
            <Input 
              type="date" 
              value={filters.endDate} 
              onChange={e => handleFilterChange('endDate', e.target.value)}
              className="w-full"
            />
          </div>
          
          <div className="space-y-2">
            <Label className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <Globe className="w-4 h-4" />
              Report Currency
            </Label>
            <Select
              value={filters.currency}
              onValueChange={(value) => handleFilterChange('currency', value)}
            >
              <SelectTrigger className="w-full bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">
                  <div className="flex items-center gap-2">
                    <CurrencyIcon currency="USD" />
                    <span>USD</span>
                  </div>
                </SelectItem>
                <SelectItem value="GBP">
                  <div className="flex items-center gap-2">
                    <CurrencyIcon currency="GBP" />
                    <span>GBP</span>
                  </div>
                </SelectItem>
                <SelectItem value="EUR">
                  <div className="flex items-center gap-2">
                    <CurrencyIcon currency="EUR" />
                    <span>EUR</span>
                  </div>
                </SelectItem>
                <SelectItem value="AED">
                  <div className="flex items-center gap-2">
                    <CurrencyIcon currency="AED" />
                    <span>AED</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Generate Button */}
      <div className="flex justify-center pt-4">
        <Button 
          onClick={onGenerate} 
          size="lg"
          disabled={isLoading}
          className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-3 shadow-lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Loading...
            </>
          ) : (
            <>
              <BarChart3 className="w-5 h-5 mr-2" />
              Generate Financial Statements
            </>
          )}
        </Button>
      </div>
    </div>
  );
}