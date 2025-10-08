import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, Mail, Phone, Briefcase, Building2, CalendarDays, DollarSign, FileText, Receipt } from 'lucide-react';
import { format, isValid, parseISO } from 'date-fns';
import { formatCurrency } from '@/components/utils/currency';
import { createPageUrl } from '@/utils';

export default function TenantViewModal({ tenant, propertyName, onClose }) {
  if (!tenant) return null;

  // Safe date parsing function
  const safeParseDate = (dateString) => {
    if (!dateString) return null;
    try {
      // Try parsing as ISO string first
      const parsed = parseISO(dateString);
      if (isValid(parsed)) return parsed;
      
      // Try parsing as regular date
      const dateObj = new Date(dateString);
      if (isValid(dateObj)) return dateObj;
      
      return null;
    } catch (error) {
      console.warn('Invalid date:', dateString);
      return null;
    }
  };

  // Safe date formatting function
  const safeDateFormat = (dateString, formatStr = 'MMMM d, yyyy') => {
    const date = safeParseDate(dateString);
    if (!date) return 'N/A';
    try {
      return format(date, formatStr);
    } catch (error) {
      console.warn('Error formatting date:', dateString);
      return 'N/A';
    }
  };

  const handleViewTransactions = () => {
    // Navigate to transactions page with tenant filter applied
    window.location.href = createPageUrl(`Transactions?tenant_id=${tenant.id}`);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-slate-800 flex items-center gap-3">
            <User className="w-6 h-6 text-slate-600" />
            {tenant.name}
          </DialogTitle>
          <DialogDescription className="flex items-center gap-2 text-base text-slate-500 pt-1">
            <Building2 className="w-4 h-4" />
            Tenant at {propertyName}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4 max-h-[70vh] overflow-y-auto pr-2">
          {/* Contact Info */}
          <div className="space-y-2">
            <h3 className="font-semibold text-slate-700">Contact Information</h3>
            <div className="text-sm space-y-1">
              <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-slate-500" /> {tenant.email || 'N/A'}</p>
              <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-500" /> {tenant.phone || 'N/A'}</p>
              <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-500" /> Emergency: {tenant.emergency_contact || 'N/A'}</p>
            </div>
          </div>
          
          {/* Professional Info */}
          <div className="space-y-2">
            <h3 className="font-semibold text-slate-700">Professional Information</h3>
            <div className="text-sm space-y-1">
              <p className="flex items-center gap-2"><Briefcase className="w-4 h-4 text-slate-500" /> Occupation: {tenant.occupation || 'N/A'}</p>
              <p className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-slate-500" /> 
                Monthly Income: {formatCurrency(tenant.monthly_income || 0, tenant.security_deposit_currency || 'USD')}
              </p>
            </div>
          </div>

          {/* Lease Details */}
          <div className="space-y-2">
            <h3 className="font-semibold text-slate-700">Lease Details</h3>
            <div className="text-sm space-y-1">
              {tenant.lease_start && (
                <p className="flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-slate-500" />
                  Lease Start: {safeDateFormat(tenant.lease_start)}
                </p>
              )}
              {tenant.lease_end && (
                <p className="flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-slate-500" />
                  Lease End: {safeDateFormat(tenant.lease_end)}
                </p>
              )}
              <p className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-slate-500" />
                Security Deposit: {formatCurrency(tenant.security_deposit || 0, tenant.security_deposit_currency || 'USD')}
              </p>
            </div>
          </div>

          {/* Custom Fields */}
          {tenant.custom_fields && Object.keys(tenant.custom_fields).length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold text-slate-700">Additional Information</h3>
              <div className="text-sm grid grid-cols-2 gap-x-4 gap-y-1">
                {Object.entries(tenant.custom_fields).map(([key, value]) => {
                  // Handle different value formats
                  let displayValue = 'N/A';
                  if (value) {
                    if (typeof value === 'object' && value.value !== undefined) {
                      // New format with type info
                      displayValue = value.type === 'date' && value.value 
                        ? safeDateFormat(value.value, 'MMM d, yyyy')
                        : value.value || 'N/A';
                    } else {
                      // Legacy format - direct value
                      displayValue = value;
                    }
                  }
                  
                  return (
                    <div key={key}>
                      <span className="text-slate-500">{key}: </span>
                      <span className="text-slate-800">{displayValue}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Notes */}
          {tenant.notes && (
            <div className="space-y-2">
              <h3 className="font-semibold text-slate-700">Notes</h3>
              <div className="bg-slate-50 p-3 rounded-lg">
                <p className="text-slate-700 text-sm whitespace-pre-wrap">{tenant.notes}</p>
              </div>
            </div>
          )}

          {/* Attachments */}
          {tenant.attachments && tenant.attachments.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold text-slate-700">Attachments</h3>
              <div className="flex flex-wrap gap-2">
                {tenant.attachments.map((file, index) => (
                  <a
                    key={index}
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline flex items-center gap-1 bg-blue-50 p-2 rounded-md"
                  >
                    <FileText className="w-4 h-4" />
                    {file.name}
                  </a>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center pt-4 border-t border-slate-200">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button 
            onClick={handleViewTransactions}
            className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
          >
            <Receipt className="w-4 h-4" />
            View Related Transactions
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}