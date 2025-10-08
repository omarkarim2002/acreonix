import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar as CalendarIcon, FileText, X, DollarSign, Users, Zap, Repeat } from "lucide-react";
import { format, parseISO, addMonths } from "date-fns";
import { motion } from "framer-motion";

export default function LeaseForm({ lease, properties, tenants, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    property_id: '',
    tenant_id: '',
    lease_start_date: '',
    lease_end_date: '',
    rent_amount: '',
    rent_frequency: 'monthly',
    security_deposit: '',
    currency: 'USD',
    lease_terms: '',
    status: 'draft',
    attachments: [],
    custom_fields: {},
  });

  const [generateTransactions, setGenerateTransactions] = useState(true);
  const [startDatePickerOpen, setStartDatePickerOpen] = useState(false);
  const [endDatePickerOpen, setEndDatePickerOpen] = useState(false);

  useEffect(() => {
    if (lease) {
      setFormData({
        ...lease,
        rent_amount: lease.rent_amount || lease.monthly_rent || '',
        rent_frequency: lease.rent_frequency || 'monthly',
        lease_start_date: lease.lease_start_date ? format(parseISO(lease.lease_start_date), 'yyyy-MM-dd') : '',
        lease_end_date: lease.lease_end_date ? format(parseISO(lease.lease_end_date), 'yyyy-MM-dd') : '',
        attachments: lease.attachments || [],
        custom_fields: lease.custom_fields || {},
      });
    }
  }, [lease]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAutofill = () => {
    if (!formData.property_id || !formData.tenant_id) {
      alert("Please select a property and a tenant first.");
      return;
    }
    const selectedProperty = properties.find(p => p.id === formData.property_id);
    const selectedTenant = tenants.find(t => t.id === formData.tenant_id);

    if (!selectedProperty || !selectedTenant) return;

    const monthlyRentFromProperty = selectedProperty.annual_rent ? selectedProperty.annual_rent / 12 : 0;
    
    setFormData(prev => ({
      ...prev,
      lease_start_date: selectedTenant.lease_start ? format(parseISO(selectedTenant.lease_start), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
      lease_end_date: selectedTenant.lease_end ? format(parseISO(selectedTenant.lease_end), 'yyyy-MM-dd') : format(addMonths(new Date(), 12), 'yyyy-MM-dd'),
      rent_amount: selectedTenant.individual_rent_amount || monthlyRentFromProperty || '',
      rent_frequency: selectedTenant.rent_frequency || 'monthly',
      security_deposit: selectedTenant.security_deposit || '',
      currency: selectedProperty.currency || 'USD',
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalData = {
      ...formData,
      rent_amount: parseFloat(formData.rent_amount) || 0,
      security_deposit: parseFloat(formData.security_deposit) || 0,
    };
    onSubmit(finalData, generateTransactions);
  };

  const availableTenants = formData.property_id
    ? tenants.filter(t => t.property_id === formData.property_id && t.status === 'active')
    : tenants;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="mb-8"
    >
      <Card className="shadow-lg">
        <CardHeader className="flex flex-row justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-slate-600" />
            {lease?.id ? 'Edit Lease' : 'Create New Lease'}
          </CardTitle>
          <Button variant="ghost" size="icon" onClick={onCancel}>
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="flex justify-end">
              <Button type="button" variant="outline" onClick={handleAutofill} disabled={!formData.property_id || !formData.tenant_id}>
                <Zap className="w-4 h-4 mr-2" />
                Autofill from Tenant
              </Button>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="property_id">Property *</Label>
                <Select value={formData.property_id} onValueChange={(value) => handleChange('property_id', value)} required>
                  <SelectTrigger><SelectValue placeholder="Select a property" /></SelectTrigger>
                  <SelectContent>
                    {properties.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tenant_id">Primary Tenant *</Label>
                <Select value={formData.tenant_id} onValueChange={(value) => handleChange('tenant_id', value)} required disabled={!formData.property_id}>
                  <SelectTrigger><SelectValue placeholder="Select a tenant" /></SelectTrigger>
                  <SelectContent>
                    {availableTenants.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="lease_start_date">Lease Start Date</Label>
                <Popover open={startDatePickerOpen} onOpenChange={setStartDatePickerOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={`w-full justify-start text-left font-normal ${!formData.lease_start_date && "text-muted-foreground"}`}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.lease_start_date ? format(parseISO(formData.lease_start_date), "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.lease_start_date ? parseISO(formData.lease_start_date) : undefined}
                      onSelect={(date) => {
                        if (date) {
                          handleChange('lease_start_date', format(date, 'yyyy-MM-dd'));
                          setStartDatePickerOpen(false);
                        }
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="lease_end_date">Lease End Date</Label>
                <Popover open={endDatePickerOpen} onOpenChange={setEndDatePickerOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={`w-full justify-start text-left font-normal ${!formData.lease_end_date && "text-muted-foreground"}`}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.lease_end_date ? format(parseISO(formData.lease_end_date), "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.lease_end_date ? parseISO(formData.lease_end_date) : undefined}
                      onSelect={(date) => {
                        if (date) {
                          handleChange('lease_end_date', format(date, 'yyyy-MM-dd'));
                          setEndDatePickerOpen(false);
                        }
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="rent_amount">Rent Amount</Label>
                <Input id="rent_amount" type="number" step="0.01" value={formData.rent_amount} onChange={(e) => handleChange('rent_amount', e.target.value)} placeholder="e.g., 1200" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rent_frequency">Rent Frequency</Label>
                <Select value={formData.rent_frequency} onValueChange={(value) => handleChange('rent_frequency', value)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="bi-annually">Bi-Annually</SelectItem>
                    <SelectItem value="annually">Annually</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 pt-4">
              <Checkbox id="generate_transactions" checked={generateTransactions} onCheckedChange={setGenerateTransactions} />
              <Label htmlFor="generate_transactions" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Automatically generate expected rent transactions for this lease
              </Label>
            </div>
            
          </CardContent>
          <CardFooter className="flex justify-end gap-3 pt-6 border-t">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit">{lease?.id ? 'Update Lease' : 'Create Lease'}</Button>
          </CardFooter>
        </form>
      </Card>
    </motion.div>
  );
}