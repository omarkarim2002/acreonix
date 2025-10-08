import React from 'react';
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Wrench, Edit, Trash2, CheckCircle2, Eye, Circle, ArrowUpCircle } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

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

const currencySymbols = { USD: "$", GBP: "£", EUR: "€", AED: "د.إ" };

export default function MaintenanceRequestCard({ request, propertyName, tenantName, vendorName, onEdit, onDelete, onStatusUpdate, onViewDetails, isPast }) {

  const currencySymbol = currencySymbols[request.currency] || '$';

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 h-full flex flex-col">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <Badge className={`${priorityColors[request.priority]}`}>{request.priority}</Badge>
              <h3 className="font-bold text-slate-800 text-lg leading-tight">{request.title}</h3>
              <p className="text-slate-600 text-sm">{propertyName}</p>
            </div>
            <Badge className={`${statusColors[request.status]} border font-medium`}>{request.status.replace('_', ' ')}</Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4 flex-grow">
          <p className="text-sm text-slate-700 line-clamp-3">{request.description}</p>
          
          <div className="space-y-2 text-sm pt-3 border-t">
            <div className="flex justify-between"><span className="text-slate-500">Submitted:</span> <span className="font-medium text-slate-700">{format(new Date(request.submitted_date), 'MMM d, yyyy')}</span></div>
            {vendorName && <div className="flex justify-between"><span className="text-slate-500">Vendor:</span> <span className="font-medium text-slate-700">{vendorName}</span></div>}
            {request.actual_cost > 0 ?
              <div className="flex justify-between"><span className="text-slate-500">Actual Cost:</span> <span className="font-bold text-red-600">{currencySymbol}{request.actual_cost.toLocaleString()}</span></div>
              : request.estimated_cost > 0 && <div className="flex justify-between"><span className="text-slate-500">Est. Cost:</span> <span className="font-medium text-red-600">{currencySymbol}{request.estimated_cost.toLocaleString()}</span></div>
            }
          </div>

          <div className="flex gap-2 justify-end pt-4 border-t">
            {isPast ? (
              <Button variant="outline" size="sm" onClick={() => onViewDetails(request)}>
                <Eye className="w-4 h-4 mr-2" />
                View Details
              </Button>
            ) : (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">Update Status</Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => onStatusUpdate(request, 'submitted')}><Circle className="w-4 h-4 mr-2 text-blue-500"/> Submitted</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onStatusUpdate(request, 'in_progress')}><ArrowUpCircle className="w-4 h-4 mr-2 text-amber-500"/> In Progress</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onStatusUpdate(request, 'completed')}><CheckCircle2 className="w-4 h-4 mr-2 text-green-500"/> Completed</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onStatusUpdate(request, 'cancelled')}>Cancelled</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button variant="secondary" size="sm" onClick={() => onEdit(request)}><Edit className="w-4 h-4 mr-2"/> Edit</Button>
                <Button variant="destructive" size="sm" onClick={() => onDelete(request.id)}><Trash2 className="w-4 h-4 mr-2"/> Delete</Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}