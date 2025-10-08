import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Property } from '@/api/entities';
import { Tenant } from '@/api/entities';
import { 
  Building2, 
  CalendarDays, 
  DollarSign, 
  FileText, 
  Users, 
  Paperclip, 
  ExternalLink,
  X
} from 'lucide-react';
import { format, isValid, parseISO } from 'date-fns';
import { formatCurrency } from '@/components/utils/currency';

export default function LeaseViewModal({ lease, onClose }) {
  const [property, setProperty] = useState(null);
  const [primaryTenant, setPrimaryTenant] = useState(null);
  const [additionalTenants, setAdditionalTenants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (lease) {
      loadRelatedData();
    }
  }, [lease]);

  const loadRelatedData = async () => {
    setIsLoading(true);
    try {
      const [propData, tenantData] = await Promise.all([
        Property.filter({ id: lease.property_id }).then(res => res[0]),
        Tenant.filter({ id: lease.tenant_id }).then(res => res[0]),
      ]);
      setProperty(propData);
      setPrimaryTenant(tenantData);

      if (lease.additional_tenant_ids && lease.additional_tenant_ids.length > 0) {
        const additionalTenantData = await Tenant.filter({ id: { $in: lease.additional_tenant_ids }});
        setAdditionalTenants(additionalTenantData);
      } else {
        setAdditionalTenants([]);
      }
    } catch (error) {
      console.error("Error loading related lease data:", error);
    }
    setIsLoading(false);
  };

  if (!lease || isLoading) {
    return (
      <Dialog open={true} onOpenChange={onClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Loading Lease Details...</DialogTitle>
          </DialogHeader>
          <div className="py-10 text-center">Loading...</div>
        </DialogContent>
      </Dialog>
    );
  }

  const safeDateFormat = (dateString) => {
    if (!dateString) return 'N/A';
    const date = parseISO(dateString);
    return isValid(date) ? format(date, 'MMM d, yyyy') : 'Invalid Date';
  };

  const statusColors = {
    draft: 'bg-slate-200 text-slate-800',
    active: 'bg-green-200 text-green-800',
    expired: 'bg-red-200 text-red-800',
    terminated: 'bg-orange-200 text-orange-800',
  };

  const allAttachments = [
    ...(lease.generated_pdf_url ? [{ name: 'Generated Lease Document', url: lease.generated_pdf_url, type: 'pdf' }] : []),
    ...(lease.attachments || [])
  ];

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <DialogTitle className="text-2xl font-bold text-slate-800">
              Lease Details
            </DialogTitle>
            <Button variant="ghost" size="icon" onClick={onClose}><X className="w-4 h-4"/></Button>
          </div>
          <DialogDescription className="flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            <span>{property?.name || 'Loading...'}</span>
            <Badge className={statusColors[lease.status] || 'bg-gray-200'}>
              {lease.status}
            </Badge>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Key Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CalendarDays className="w-5 h-5 text-slate-500 mt-1" />
                <div>
                  <p className="text-sm text-slate-500">Term</p>
                  <p className="font-semibold text-slate-800">
                    {safeDateFormat(lease.lease_start_date)} - {safeDateFormat(lease.lease_end_date)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="w-5 h-5 text-slate-500 mt-1" />
                <div>
                  <p className="text-sm text-slate-500">Tenants</p>
                  <ul className="font-semibold text-slate-800 list-disc list-inside">
                    <li>{primaryTenant?.name || 'Primary Tenant'} (Primary)</li>
                    {additionalTenants.map(t => <li key={t.id}>{t.name}</li>)}
                  </ul>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <DollarSign className="w-5 h-5 text-slate-500 mt-1" />
                <div>
                  <p className="text-sm text-slate-500">Rent</p>
                  <p className="font-semibold text-slate-800">
                    {formatCurrency(lease.rent_amount, lease.currency)} / {lease.rent_frequency}
                  </p>
                </div>
              </div>
               <div className="flex items-start gap-3">
                <DollarSign className="w-5 h-5 text-slate-500 mt-1" />
                <div>
                  <p className="text-sm text-slate-500">Security Deposit</p>
                  <p className="font-semibold text-slate-800">
                    {formatCurrency(lease.security_deposit, lease.currency)}
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Lease Terms */}
          <div>
            <h3 className="font-semibold text-slate-800 mb-2 flex items-center gap-2"><FileText className="w-4 h-4"/>Lease Terms</h3>
            <div className="p-4 bg-slate-50 rounded-lg border max-h-40 overflow-y-auto">
              <p className="text-sm text-slate-700 whitespace-pre-wrap">
                {lease.lease_terms || 'No custom terms specified.'}
              </p>
            </div>
          </div>

          {/* Attachments */}
          {allAttachments.length > 0 && (
            <div>
              <h3 className="font-semibold text-slate-800 mb-2 flex items-center gap-2"><Paperclip className="w-4 h-4"/>Attachments</h3>
              <div className="space-y-2">
                {allAttachments.map((file, index) => (
                  <a 
                    key={index} 
                    href={file.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex items-center justify-between p-3 bg-white border rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <span className="text-sm font-medium text-blue-600">{file.name}</span>
                    <ExternalLink className="w-4 h-4 text-slate-400"/>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}