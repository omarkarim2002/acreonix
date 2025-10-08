import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, UserCheck } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";

export default function TenantReactivationModal({ tenant, properties, onConfirm, onCancel }) {
  const [formData, setFormData] = useState({
    property_id: '',
    lease_start: '',
    lease_end: '',
    monthly_income: tenant.monthly_income || 0,
    security_deposit: tenant.security_deposit || 0,
    notes: tenant.notes || '',
    // Include all required tenant fields to avoid validation errors
    name: tenant.name,
    email: tenant.email,
    phone: tenant.phone,
    emergency_contact: tenant.emergency_contact || '',
    occupation: tenant.occupation || '',
    security_deposit_currency: tenant.security_deposit_currency || 'USD',
    attachments: tenant.attachments || [],
    custom_fields: tenant.custom_fields || {},
    messaging_permissions: tenant.messaging_permissions || null
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.property_id) {
      alert('Please select a property');
      return;
    }
    
    // Ensure numeric fields are properly formatted
    const finalData = {
      ...formData,
      monthly_income: formData.monthly_income === '' ? 0 : parseFloat(formData.monthly_income) || 0,
      security_deposit: formData.security_deposit === '' ? 0 : parseFloat(formData.security_deposit) || 0,
      status: 'active'
    };
    
    onConfirm(finalData);
  };

  const availableProperties = properties.filter(p => p.status === 'vacant' || p.status === 'maintenance');

  return (
    <Dialog open={true} onOpenChange={onCancel}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <UserCheck className="w-5 h-5 text-green-600" />
            Reactivate {tenant.name}
          </DialogTitle>
        </DialogHeader>

        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-800">Review Required</p>
                <p className="text-xs text-amber-700 mt-1">
                  Please review and update the tenant's information before reactivating.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="property_id">Assign to Property *</Label>
            <Select
              value={formData.property_id}
              onValueChange={(value) => setFormData(prev => ({ ...prev, property_id: value }))}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a property" />
              </SelectTrigger>
              <SelectContent>
                {availableProperties.length === 0 ? (
                  <div className="p-2 text-sm text-slate-500">No vacant properties available</div>
                ) : (
                  availableProperties.map(property => (
                    <SelectItem key={property.id} value={property.id}>
                      {property.name} ({property.status})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="lease_start">Lease Start</Label>
              <Input
                id="lease_start"
                type="date"
                value={formData.lease_start}
                onChange={(e) => setFormData(prev => ({ ...prev, lease_start: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lease_end">Lease End</Label>
              <Input
                id="lease_end"
                type="date"
                value={formData.lease_end}
                onChange={(e) => setFormData(prev => ({ ...prev, lease_end: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="monthly_income">Monthly Income</Label>
              <Input
                id="monthly_income"
                type="number"
                value={formData.monthly_income}
                onChange={(e) => setFormData(prev => ({ ...prev, monthly_income: e.target.value }))}
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="security_deposit">Security Deposit</Label>
              <Input
                id="security_deposit"
                type="number"
                value={formData.security_deposit}
                onChange={(e) => setFormData(prev => ({ ...prev, security_deposit: e.target.value }))}
                placeholder="0"
              />
            </div>
          </div>
        </form>

        <DialogFooter className="gap-2 pt-4">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            className="bg-green-600 hover:bg-green-700"
            disabled={availableProperties.length === 0}
          >
            Reactivate Tenant
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}