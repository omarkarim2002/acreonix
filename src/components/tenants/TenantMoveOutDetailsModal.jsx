import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarDays, DollarSign, FileText, Paperclip, X } from "lucide-react";
import { format } from "date-fns";
import { formatCurrency } from "@/components/utils/currency";

export default function TenantMoveOutDetailsModal({ tenant, moveOutDetails, onClose, onReactivate }) {
  if (!tenant || !moveOutDetails) return null;

  const reasonLabels = {
    end_of_lease: "End of Lease",
    eviction: "Eviction",
    mutual_agreement: "Mutual Agreement",
    other: "Other"
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <div>
              <DialogTitle className="text-2xl font-bold text-slate-800">
                {tenant.name} - Move-Out Details
              </DialogTitle>
              <p className="text-slate-600 mt-1">
                Moved out on {format(new Date(moveOutDetails.move_out_date), 'MMMM d, yyyy')}
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="py-4 space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          {/* Basic Move-Out Info */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-slate-600" />
                Move-Out Information
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-slate-500">Move-Out Date</p>
                  <p className="font-semibold text-slate-800">
                    {format(new Date(moveOutDetails.move_out_date), 'MMMM d, yyyy')}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Reason for Leaving</p>
                  <Badge variant="outline" className="mt-1">
                    {reasonLabels[moveOutDetails.reason_for_leaving] || moveOutDetails.reason_for_leaving}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Security Deposit Settlement */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-600" />
                Security Deposit Settlement
              </h3>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-slate-500">Deposit Held</p>
                  <p className="font-semibold text-slate-800">
                    {formatCurrency(moveOutDetails.security_deposit_held || 0, tenant.security_deposit_currency || 'USD')}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Deposit Returned</p>
                  <p className="font-semibold text-green-600">
                    {formatCurrency(moveOutDetails.security_deposit_returned || 0, tenant.security_deposit_currency || 'USD')}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Deductions</p>
                  <p className="font-semibold text-red-600">
                    {formatCurrency(moveOutDetails.deductions_amount || 0, tenant.security_deposit_currency || 'USD')}
                  </p>
                </div>
              </div>
              {moveOutDetails.deductions_reason && (
                <div className="mt-3">
                  <p className="text-slate-500 text-sm">Deduction Reason</p>
                  <p className="text-slate-700 text-sm mt-1">{moveOutDetails.deductions_reason}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Property Condition & Inventory */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5 text-slate-600" />
                Property Condition & Inventory
              </h3>
              {moveOutDetails.inventory_checklist_notes ? (
                <div className="mb-4">
                  <p className="text-slate-500 text-sm">Condition Notes</p>
                  <div className="bg-slate-50 p-3 rounded-lg mt-1">
                    <p className="text-slate-700 text-sm whitespace-pre-wrap">
                      {moveOutDetails.inventory_checklist_notes}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-slate-500 text-sm mb-4">No condition notes recorded.</p>
              )}

              {moveOutDetails.inventory_attachments && moveOutDetails.inventory_attachments.length > 0 && (
                <div>
                  <p className="text-slate-500 text-sm mb-2">Attachments ({moveOutDetails.inventory_attachments.length})</p>
                  <div className="space-y-2">
                    {moveOutDetails.inventory_attachments.map((file, index) => (
                      <a
                        key={index}
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg text-blue-600 hover:bg-slate-100 transition-colors text-sm"
                      >
                        <Paperclip className="w-4 h-4" />
                        {file.name}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Final Settlement */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-slate-600" />
                Final Settlement
              </h3>
              <div className="space-y-3">
                {moveOutDetails.settlement_notes && (
                  <div>
                    <p className="text-slate-500 text-sm">Settlement Notes</p>
                    <div className="bg-slate-50 p-3 rounded-lg mt-1">
                      <p className="text-slate-700 text-sm whitespace-pre-wrap">
                        {moveOutDetails.settlement_notes}
                      </p>
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-slate-500 text-sm">Final Balance</p>
                  <p className={`font-semibold text-lg ${
                    (moveOutDetails.final_balance || 0) > 0 
                      ? 'text-red-600' 
                      : (moveOutDetails.final_balance || 0) < 0 
                        ? 'text-green-600' 
                        : 'text-slate-800'
                  }`}>
                    {moveOutDetails.final_balance > 0 && '+'}
                    {formatCurrency(moveOutDetails.final_balance || 0, tenant.security_deposit_currency || 'USD')}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {(moveOutDetails.final_balance || 0) > 0 
                      ? 'Amount owed by tenant' 
                      : (moveOutDetails.final_balance || 0) < 0 
                        ? 'Amount owed to tenant' 
                        : 'Fully settled'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button 
            onClick={onReactivate}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            Reactivate Tenant
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}