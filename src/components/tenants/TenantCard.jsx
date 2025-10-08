import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { 
  User, 
  Phone, 
  Mail, 
  Home, 
  Calendar,
  DollarSign,
  Eye, 
  Edit, 
  Trash2, 
  MoreHorizontal,
  FileText,
  LogOut,
  RotateCcw,
  Zap,
  RefreshCw
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { formatCurrency } from "@/components/utils/currency";

const getStatusColor = (status) => {
  const statusColors = {
    active: "bg-green-100 text-green-800 border-green-200",
    inactive: "bg-red-100 text-red-800 border-red-200",
    pending: "bg-yellow-100 text-yellow-800 border-yellow-200"
  };
  return statusColors[status] || "bg-slate-100 text-slate-800 border-slate-200";
};

export default function TenantCard({ 
  tenant, 
  property, 
  lease,
  onEdit, 
  onDelete, 
  onView,
  onMoveOut,
  onReactivate,
  onGenerateTransactions,
  isGeneratingTransactions = false,
  currentUser
}) {
  const [imageError, setImageError] = useState(false);

  if (!tenant || !tenant.id) {
    return null;
  }

  const hasLease = lease && lease.id;
  const canGenerateTransactions = hasLease && tenant.status === 'active';
  const isCurrentlyGenerating = isGeneratingTransactions;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="bg-white/90 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold text-lg">
                {tenant.name?.charAt(0)?.toUpperCase() || 'T'}
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-slate-800">
                  {tenant.name || 'Unknown Tenant'}
                </CardTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Badge className={`${getStatusColor(tenant.status)} border text-xs font-medium`}>
                    {tenant.status}
                  </Badge>
                  {tenant.is_primary_tenant && (
                    <Badge variant="outline" className="text-xs">Primary</Badge>
                  )}
                </div>
              </div>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-600">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => onView?.(tenant)}>
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit?.(tenant)}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Tenant
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to={`${createPageUrl('Transactions')}?tenant_id=${tenant.id}`}>
                    <FileText className="w-4 h-4 mr-2" />
                    View Transactions
                  </Link>
                </DropdownMenuItem>
                {canGenerateTransactions && (
                  <DropdownMenuItem 
                    onClick={() => onGenerateTransactions?.(tenant, lease)}
                    disabled={isCurrentlyGenerating}
                  >
                    {isCurrentlyGenerating ? (
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Zap className="w-4 h-4 mr-2" />
                    )}
                    Generate Transactions
                  </DropdownMenuItem>
                )}
                {tenant.status === 'active' && (
                  <DropdownMenuItem onClick={() => onMoveOut?.(tenant)}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Move Out
                  </DropdownMenuItem>
                )}
                {tenant.status === 'inactive' && (
                  <DropdownMenuItem onClick={() => onReactivate?.(tenant)}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reactivate
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem 
                  onClick={() => onDelete?.(tenant.id)}
                  className="text-red-600 focus:text-red-600"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Tenant
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>

        <CardContent className="pt-0 space-y-4">
          {/* Contact Information */}
          <div className="space-y-2">
            {tenant.email && (
              <div className="flex items-center text-slate-600 text-sm">
                <Mail className="w-4 h-4 mr-2 flex-shrink-0" />
                <span className="truncate">{tenant.email}</span>
              </div>
            )}
            {tenant.phone && (
              <div className="flex items-center text-slate-600 text-sm">
                <Phone className="w-4 h-4 mr-2 flex-shrink-0" />
                <span>{tenant.phone}</span>
              </div>
            )}
          </div>

          {/* Property Information */}
          {property && (
            <div className="flex items-center text-slate-600 text-sm">
              <Home className="w-4 h-4 mr-2 flex-shrink-0" />
              <span className="truncate">{property.name}</span>
            </div>
          )}

          {/* Lease Information */}
          {hasLease && (
            <div className="space-y-2 p-3 bg-slate-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Lease Details</span>
                <Link to={`${createPageUrl('LeaseManagement')}?tenant_id=${tenant.id}`}>
                  <Button variant="ghost" size="sm" className="h-6 text-xs">
                    View Lease
                  </Button>
                </Link>
              </div>
              
              <div className="space-y-1 text-xs text-slate-600">
                {lease.lease_start_date && lease.lease_end_date && (
                  <div className="flex items-center">
                    <Calendar className="w-3 h-3 mr-1" />
                    <span>
                      {format(new Date(lease.lease_start_date), 'MMM d, yyyy')} - {format(new Date(lease.lease_end_date), 'MMM d, yyyy')}
                    </span>
                  </div>
                )}
                
                {lease.rent_amount && (
                  <div className="flex items-center">
                    <DollarSign className="w-3 h-3 mr-1" />
                    <span>
                      {formatCurrency(lease.rent_amount, lease.currency)} / {lease.rent_frequency || 'monthly'}
                    </span>
                  </div>
                )}

                {lease.security_deposit && (
                  <div className="text-xs text-slate-500">
                    Security Deposit: {formatCurrency(lease.security_deposit, lease.currency)}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Individual Rent Information (for shared leases) */}
          {tenant.individual_rent_amount > 0 && (
            <div className="text-sm text-slate-600">
              <span className="font-medium">Individual Rent:</span> {formatCurrency(tenant.individual_rent_amount, property?.currency)}
            </div>
          )}

          {/* Security Deposit */}
          {tenant.security_deposit > 0 && (
            <div className="text-sm text-slate-600">
              <span className="font-medium">Security Deposit:</span> {formatCurrency(tenant.security_deposit, tenant.security_deposit_currency)}
            </div>
          )}

          {/* Move Out Information for Inactive Tenants */}
          {tenant.status === 'inactive' && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="text-sm font-medium text-red-800 mb-1">Tenant Moved Out</div>
              <div className="text-xs text-red-600">
                This tenant is no longer active in the system.
              </div>
            </div>
          )}

          {/* Generate Transactions Action */}
          {canGenerateTransactions && (
            <div className="mt-4 pt-3 border-t border-slate-100">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onGenerateTransactions?.(tenant, lease)}
                disabled={isCurrentlyGenerating}
                className="w-full"
              >
                {isCurrentlyGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 mr-2" />
                    Generate Rent Transactions
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-3 border-t border-slate-100">
            <Badge variant="outline" className="text-xs capitalize">
              {tenant.rent_frequency || 'monthly'} rent
            </Badge>
            
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onView?.(tenant)}
                className="text-xs px-3 py-1 h-7"
              >
                <Eye className="w-3 h-3 mr-1" />
                View
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit?.(tenant)}
                className="text-xs px-3 py-1 h-7"
              >
                <Edit className="w-3 h-3 mr-1" />
                Edit
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}