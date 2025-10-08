
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { formatCurrency } from "@/components/utils/currency";
import { Calendar, DollarSign, User, Building2, Wrench, Tag, FileText, Paperclip, X } from "lucide-react";

export default function MaintenanceRequestDetailsModal({ request, propertyName, tenantName, vendorName, onClose }) {
  if (!request) return null;

  const statusColors = {
    submitted: "bg-blue-100 text-blue-800 border-blue-200",
    in_progress: "bg-amber-100 text-amber-800 border-amber-200",
    completed: "bg-green-100 text-green-800 border-green-200",
    cancelled: "bg-gray-100 text-gray-800 border-gray-200",
  };

  const priorityColors = {
    low: "bg-slate-100 text-slate-800",
    medium: "bg-yellow-100 text-yellow-800",
    high: "bg-orange-100 text-orange-800",
    urgent: "bg-red-100 text-red-800",
  };
  
  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <div>
              <DialogTitle className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                <Wrench className="w-6 h-6 text-slate-600" />
                {request.title}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-4 text-base text-slate-500 pt-1">
                <span className="flex items-center gap-2"><Building2 className="w-4 h-4" />{propertyName}</span>
                <Badge className={`${statusColors[request.status]} border font-medium`}>{request.status.replace('_', ' ')}</Badge>
                <Badge className={priorityColors[request.priority]}>{request.priority}</Badge>
              </DialogDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}><X className="w-4 h-4" /></Button>
          </div>
        </DialogHeader>
        <div className="py-4 space-y-4 max-h-[70vh] overflow-y-auto pr-2">
          {/* Key Details */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-slate-500 flex items-center gap-1"><Calendar className="w-3 h-3" /> Submitted</p>
              <p className="font-semibold text-slate-800">{format(new Date(request.submitted_date), 'MMM d, yyyy')}</p>
            </div>
            {request.scheduled_date && (
              <div>
                <p className="text-slate-500 flex items-center gap-1"><Calendar className="w-3 h-3" /> Scheduled</p>
                <p className="font-semibold text-slate-800">{format(new Date(request.scheduled_date), 'MMM d, yyyy')}</p>
              </div>
            )}
            {request.completed_date && (
              <div>
                <p className="text-slate-500 flex items-center gap-1"><Calendar className="w-3 h-3" /> Completed</p>
                <p className="font-semibold text-slate-800">{format(new Date(request.completed_date), 'MMM d, yyyy')}</p>
              </div>
            )}
            <div>
              <p className="text-slate-500 flex items-center gap-1"><Tag className="w-3 h-3" /> Category</p>
              <p className="font-semibold text-slate-800 capitalize">{request.category}</p>
            </div>
            {tenantName !== 'N/A' && (
              <div>
                <p className="text-slate-500 flex items-center gap-1"><User className="w-3 h-3" /> Reported By</p>
                <p className="font-semibold text-slate-800">{tenantName}</p>
              </div>
            )}
            {vendorName !== 'N/A' && (
              <div>
                <p className="text-slate-500 flex items-center gap-1"><User className="w-3 h-3" /> Assigned Vendor</p>
                <p className="font-semibold text-slate-800">{vendorName}</p>
              </div>
            )}
          </div>
          
          {/* Costs */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-slate-500 flex items-center gap-1"><DollarSign className="w-3 h-3" /> Estimated Cost</p>
              <p className="font-semibold text-slate-800">{formatCurrency(request.estimated_cost || 0, request.currency)}</p>
            </div>
            <div>
              <p className="text-slate-500 flex items-center gap-1"><DollarSign className="w-3 h-3" /> Actual Cost</p>
              <p className="font-semibold text-red-600">{formatCurrency(request.actual_cost || 0, request.currency)}</p>
            </div>
          </div>

          {/* Description & Notes */}
          <div>
            <h4 className="font-semibold text-slate-700 mb-1">Description</h4>
            <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-md">{request.description}</p>
          </div>
          
          {request.notes && (
            <div>
              <h4 className="font-semibold text-slate-700 mb-1">Notes</h4>
              <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-md">{request.notes}</p>
            </div>
          )}

          {/* Attachments */}
          {request.attachments && request.attachments.length > 0 && (
            <div>
              <h4 className="font-semibold text-slate-700 mb-2 flex items-center gap-2"><Paperclip className="w-4 h-4" /> Attachments</h4>
              <div className="flex flex-wrap gap-2">
                {request.attachments.map((file, index) => (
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
      </DialogContent>
    </Dialog>
  );
}
