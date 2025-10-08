
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  DollarSign, 
  CalendarDays, 
  User, 
  Building2, 
  Edit, 
  Trash2, 
  FileText, 
  Download, 
  Eye,
  Plus,
  Upload,
  Palette
} from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { format, isValid, parseISO } from "date-fns";
import { motion } from "framer-motion";
import { useCurrency } from "@/components/contexts/CurrencyContext";
import { formatCurrency } from "@/components/utils/currency";

export default function LeaseCard({ 
  lease, 
  property, 
  tenant, 
  onEdit, 
  onDelete, 
  onGenerateDocument, 
  onViewDocument,
  onUploadDocument,
  onGenerateWithCanva,
  onView // Added prop
}) {
  const { globalCurrency } = useCurrency();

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

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <Card className="h-full flex flex-col shadow-lg">
        <CardHeader>
          <div className="flex justify-between items-start">
            <CardTitle className="text-slate-800 text-lg">Lease Agreement</CardTitle>
            <Badge className={statusColors[lease.status] || 'bg-gray-200'}>
              {lease.status}
            </Badge>
          </div>
          <div className="text-sm text-slate-500 flex items-center gap-2 pt-1">
            <Building2 className="w-4 h-4" />
            <span>{property?.name || 'N/A'}</span>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 flex-grow">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <User className="w-4 h-4" />
            <span>Tenant: {tenant?.name || 'N/A'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <CalendarDays className="w-4 h-4" />
            <span>{safeDateFormat(lease.lease_start_date)} - {safeDateFormat(lease.lease_end_date)}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <DollarSign className="w-4 h-4" />
            <span>Rent: {formatCurrency(lease.rent_amount, lease.currency)} / {lease.rent_frequency}</span>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between items-center bg-slate-50 p-3 rounded-b-xl">
          <div className="flex gap-2">
            {lease.generated_pdf_url && (
              <>
                <Button variant="outline" size="sm" onClick={() => onViewDocument(lease.generated_pdf_url)}>
                  <Eye className="w-3 h-3 mr-1" /> View Doc
                </Button>
                <a href={lease.generated_pdf_url} download={`Lease-${property?.name}-${tenant?.name}.pdf`}>
                  <Button size="sm">
                    <Download className="w-3 h-3 mr-1" /> Download
                  </Button>
                </a>
              </>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => onView(lease)}>
              <Eye className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => onEdit(lease)}>
              <Edit className="w-4 h-4" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="h-8 w-8">
                  <Plus className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onGenerateDocument(lease)}>
                  <FileText className="w-4 h-4 mr-2" />
                  Generate Document
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onUploadDocument(lease)}>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Own Document
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onGenerateWithCanva(lease)}>
                  <Palette className="w-4 h-4 mr-2" />
                  Generate with Canva
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-red-600" onClick={() => onDelete(lease.id)}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Lease
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
