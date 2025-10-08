
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format, isValid, parseISO } from 'date-fns';
import { formatCurrency } from '@/components/utils/currency';
import { Calendar, Home, User, CheckCircle, AlertTriangle, Camera, Key, Sparkles, Wrench, FileText, Download, Printer, Paperclip } from 'lucide-react';

const conditionOptions = {
  excellent: { label: 'Excellent', color: 'bg-green-100 text-green-800' },
  good: { label: 'Good', color: 'bg-blue-100 text-blue-800' },
  fair: { label: 'Fair', color: 'bg-yellow-100 text-yellow-800' },
  poor: { label: 'Poor', color: 'bg-red-100 text-red-800' },
  damaged: { label: 'Damaged', color: 'bg-red-100 text-red-800' }
};

const ReportSection = ({ title, icon, children }) => (
    <div className="mb-6">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-700 mb-3 border-b pb-2">
            {icon}
            {title}
        </h3>
        <div className="space-y-4 text-sm">{children}</div>
    </div>
);

const DetailItem = ({ label, value, children }) => (
    <div>
        <p className="text-slate-500">{label}</p>
        {value ? <p className="font-medium text-slate-800">{value}</p> : children}
    </div>
);

export default function MoveOutReportModal({ tenant, moveOutDetails, onClose }) {
  if (!tenant || !moveOutDetails) return null;

  const safeDateFormat = (dateString) => {
    if (!dateString) return 'N/A';
    const date = parseISO(dateString);
    return isValid(date) ? format(date, 'MMMM d, yyyy') : 'N/A';
  };
  
  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <style>
        {`
          @media print {
            body {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .no-print {
              display: none !important;
            }
            .print-content {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              height: auto;
              overflow: visible;
              max-height: none;
              border: none;
              box-shadow: none;
              padding: 0;
              margin: 0;
            }
            .print-dialog {
                max-width: 100% !important;
                width: 100% !important;
            }
            .print-header {
                border-bottom: 2px solid #e2e8f0;
                padding-bottom: 1rem;
            }
          }
        `}
      </style>
      <Dialog open={true} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl print-dialog">
          <div className="max-h-[85vh] overflow-y-auto pr-4 print-content">
            <DialogHeader className="print-header">
              <DialogTitle className="text-3xl font-bold text-slate-900">Move-Out Inspection Report</DialogTitle>
              <DialogDescription className="text-base text-slate-600">
                For Tenant: <span className="font-semibold">{tenant.name}</span> | 
                Property: <span className="font-semibold">{tenant.propertyName}</span>
              </DialogDescription>
            </DialogHeader>

            <div className="py-6">
                {/* General Info */}
                <ReportSection title="General Information" icon={<Calendar className="w-5 h-5" />}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <DetailItem label="Move-Out Date" value={safeDateFormat(moveOutDetails.move_out_date)} />
                        <DetailItem label="Reason for Leaving" value={moveOutDetails.reason_for_leaving?.replace(/_/g, ' ')} />
                        <DetailItem label="Forwarding Address" value={moveOutDetails.forwarding_address || 'Not provided'} />
                    </div>
                </ReportSection>
            
                {/* Deposit Settlement */}
                <ReportSection title="Security Deposit Settlement" icon={<AlertTriangle className="w-5 h-5" />}>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         <DetailItem label="Deposit Held" value={formatCurrency(moveOutDetails.security_deposit_held || 0, tenant.security_deposit_currency)} />
                         <DetailItem label="Deposit Returned" value={formatCurrency(moveOutDetails.security_deposit_returned || 0, tenant.security_deposit_currency)} />
                         <DetailItem label="Deductions" value={formatCurrency(moveOutDetails.deductions_amount || 0, tenant.security_deposit_currency)} />
                    </div>
                    {moveOutDetails.deductions_reason && (
                        <DetailItem label="Reason for Deductions">
                            <p className="p-2 bg-slate-50 rounded mt-1">{moveOutDetails.deductions_reason}</p>
                        </DetailItem>
                    )}
                </ReportSection>

                {/* Property Condition */}
                <ReportSection title="Property Condition" icon={<Home className="w-5 h-5" />}>
                    <DetailItem label="Overall Condition">
                        <Badge className={`${conditionOptions[moveOutDetails.overall_property_condition]?.color || ''} text-base`}>
                            {conditionOptions[moveOutDetails.overall_property_condition]?.label || 'N/A'}
                        </Badge>
                    </DetailItem>
                    <div className="mt-4 space-y-3">
                        {moveOutDetails.inspection_areas?.map((area, index) => (
                            <div key={index} className="p-3 border rounded-lg">
                                <div className="flex justify-between items-center">
                                    <h4 className="font-semibold text-base">{area.area}</h4>
                                    <Badge className={`${conditionOptions[area.condition]?.color || ''}`}>{conditionOptions[area.condition]?.label}</Badge>
                                </div>
                                {area.notes && <p className="mt-2 text-slate-600 pl-2 border-l-2 border-slate-200">{area.notes}</p>}
                                {area.attachments?.length > 0 && (
                                    <div className="mt-2">
                                        <h5 className="text-xs text-slate-500 mb-1">Attachments:</h5>
                                        <div className="flex flex-wrap gap-2">
                                            {area.attachments.map((file, i) => (
                                                <a key={i} href={file.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-xs hover:underline flex items-center gap-1">
                                                    <Paperclip className="w-3 h-3" />
                                                    {file.name}
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                     {moveOutDetails.custom_inspection_fields?.length > 0 && (
                        <div className="mt-4">
                             <h4 className="font-semibold text-base mb-2">Custom Fields</h4>
                             <div className="space-y-2">
                                {moveOutDetails.custom_inspection_fields.map((field, i) => (
                                    <div key={i} className="flex gap-2">
                                        <span className="font-medium text-slate-600">{field.name}:</span>
                                        <span>{field.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </ReportSection>
                
                 {/* Utilities & Keys */}
                <ReportSection title="Utilities & Final Checks" icon={<CheckCircle className="w-5 h-5" />}>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <DetailItem label="Electricity Reading" value={moveOutDetails.utilities_readings?.electricity || 'N/A'} />
                         <DetailItem label="Gas Reading" value={moveOutDetails.utilities_readings?.gas || 'N/A'} />
                         <DetailItem label="Water Reading" value={moveOutDetails.utilities_readings?.water || 'N/A'} />
                         <DetailItem label="Other Readings" value={moveOutDetails.utilities_readings?.other || 'N/A'} />
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                         <DetailItem label="Keys Returned"><Badge variant={moveOutDetails.keys_returned ? "default" : "destructive"}>{moveOutDetails.keys_returned ? 'Yes' : 'No'}</Badge></DetailItem>
                         <DetailItem label="Cleaning Required"><Badge variant={moveOutDetails.cleaning_required ? "destructive" : "default"}>{moveOutDetails.cleaning_required ? 'Yes' : 'No'}</Badge></DetailItem>
                     </div>
                     {moveOutDetails.repairs_required && <DetailItem label="Repairs Required" value={moveOutDetails.repairs_required} />}
                </ReportSection>

                {/* Final Notes & Attachments */}
                 <ReportSection title="Final Notes & Attachments" icon={<FileText className="w-5 h-5" />}>
                    {moveOutDetails.inventory_checklist_notes && (
                        <DetailItem label="General Move-Out Notes">
                            <p className="p-2 bg-slate-50 rounded mt-1 whitespace-pre-wrap">{moveOutDetails.inventory_checklist_notes}</p>
                        </DetailItem>
                    )}
                    {moveOutDetails.inventory_attachments?.length > 0 && (
                        <DetailItem label="General Attachments">
                             <div className="flex flex-col gap-2 mt-1">
                                {moveOutDetails.inventory_attachments.map((file, i) => (
                                    <a key={i} href={file.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center gap-1">
                                        <Paperclip className="w-3 h-3" />
                                        {file.name}
                                    </a>
                                ))}
                            </div>
                        </DetailItem>
                    )}
                 </ReportSection>
            </div>
          </div>
          <DialogFooter className="no-print">
            <Button variant="outline" onClick={onClose}>Close</Button>
            <Button onClick={handlePrint}><Printer className="mr-2 h-4 w-4" /> Export / Print</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
