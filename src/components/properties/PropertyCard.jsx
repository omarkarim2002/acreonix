
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { 
  MapPin, 
  Users, 
  Eye, 
  Edit, 
  Trash2, 
  Share2, 
  MoreHorizontal,
  Building2,
  User,
  ArrowRightLeft,
  Receipt
} from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";
import { formatCurrency } from "@/components/utils/currency";
import { format, isValid, parseISO } from "date-fns";

const getStatusColor = (status) => {
  const statusColors = {
    occupied: "bg-green-100 text-green-800 border-green-200",
    vacant: "bg-red-100 text-red-800 border-red-200", 
    maintenance: "bg-yellow-100 text-yellow-800 border-yellow-200"
  };
  return statusColors[status] || "bg-slate-100 text-slate-800 border-slate-200";
};

const getOwnershipTypeColor = (type) => {
  const typeColors = {
    owned: "bg-blue-100 text-blue-800 border-blue-200",
    managing: "bg-purple-100 text-purple-800 border-purple-200",
    shared_to_me: "bg-teal-100 text-teal-800 border-teal-200"
  };
  return typeColors[type] || "bg-slate-100 text-slate-800 border-slate-200";
};

export default function PropertyCard({ 
  property, 
  owners = [], 
  buildings = [], 
  tenants = [], 
  currentUser,
  managerName,
  onEdit, 
  onDelete, 
  onShare, 
  onRequestOwnership,
  onCreateSaleListing,
}) {
  const [imageError, setImageError] = useState(false);

  if (!property || !property.id) {
    return null;
  }

  const safeProperty = {
    id: property.id || '',
    name: property.name || 'Unnamed Property',
    address: property.address || 'No address provided',
    city: property.city || '',
    status: property.status || 'vacant',
    ownership_type: property.ownership_type || 'owned',
    owner_id: property.owner_id || '',
    building_id: property.building_id || '',
    created_by_user: property.created_by_user || '',
    annual_rent: property.annual_rent || 0,
    currency: property.currency || 'USD',
    property_type: property.property_type || 'apartment',
    max_tenants: property.max_tenants || 1,
    current_tenant_count: property.current_tenant_count || 0,
    images: Array.isArray(property.images) ? property.images : [],
    service_charge_amount: property.service_charge_amount || 0,
    ground_rent_amount: property.ground_rent_amount || 0,
    service_charge_frequency: property.service_charge_frequency,
    ground_rent_frequency: property.ground_rent_frequency,
    manager_id: property.manager_id || '',
    sale_property_id: property.sale_property_id || null, // Added to safeProperty
  };

  const safeOwners = Array.isArray(owners) ? owners : [];
  const safeBuildings = Array.isArray(buildings) ? buildings : [];
  const safeTenants = Array.isArray(tenants) ? tenants : [];

  const owner = safeOwners.find(o => o && o.id === safeProperty.owner_id);
  const building = safeBuildings.find(b => b && b.id === safeProperty.building_id);
  const propertyTenants = safeTenants.filter(t => t && t.property_id === safeProperty.id && t.status === 'active');

  const currentUserEmail = currentUser?.email || '';
  const isOwner = safeProperty.created_by_user === currentUserEmail;
  const isSharedToMe = safeProperty.ownership_type === 'shared_to_me';
  const canEdit = isOwner || safeProperty.ownership_type === 'managing';
  const canShare = isOwner;
  const canDelete = isOwner;
  const canRequestOwnership = isSharedToMe;

  const displayImage = !imageError && safeProperty.images.length > 0 && safeProperty.images[0]?.url;
  const monthlyRent = safeProperty.annual_rent ? safeProperty.annual_rent / 12 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="bg-white/90 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden flex flex-col h-full">
        <div className="relative h-48 overflow-hidden">
          {displayImage ? (
            <img
              src={safeProperty.images[0].url}
              alt={safeProperty.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
              <Building2 className="w-16 h-16 text-slate-400" />
            </div>
          )}
          
          <div className="absolute top-3 left-3 flex gap-2">
            <Badge className={`${getStatusColor(safeProperty.status)} border text-xs font-medium`}>
              {safeProperty.status}
            </Badge>
            <Badge className={`${getOwnershipTypeColor(safeProperty.ownership_type)} border text-xs font-medium`}>
              {safeProperty.ownership_type === 'shared_to_me' ? 'Shared' : (safeProperty.ownership_type === 'managing' ? 'Managing' : 'Owned')}
            </Badge>
          </div>

          <div className="absolute top-3 right-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="bg-white/80 backdrop-blur-sm hover:bg-white/90 text-slate-700">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem asChild>
                  <Link to={`${createPageUrl('PropertyDetail')}?id=${safeProperty.id}`}>
                    <Eye className="w-4 h-4 mr-2" />
                    Detailed View
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to={`${createPageUrl('Transactions')}?property_id=${safeProperty.id}`}>
                    <Receipt className="w-4 h-4 mr-2" />
                    View Transactions
                  </Link>
                </DropdownMenuItem>
                {canEdit && (
                  <DropdownMenuItem onClick={() => onEdit?.(safeProperty)}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Property
                  </DropdownMenuItem>
                )}
                {!safeProperty.sale_property_id && (
                  <DropdownMenuItem onClick={() => onCreateSaleListing?.(safeProperty)}>
                    <ArrowRightLeft className="w-4 h-4 mr-2" />
                    List for Sale
                  </DropdownMenuItem>
                )}
                {canShare && (
                  <DropdownMenuItem onClick={() => onShare?.(safeProperty)}>
                    <Share2 className="w-4 h-4 mr-2" />
                    Share Property
                  </DropdownMenuItem>
                )}
                {canRequestOwnership && (
                  <DropdownMenuItem onClick={() => onRequestOwnership?.(safeProperty)}>
                    <ArrowRightLeft className="w-4 h-4 mr-2" />
                    Request Ownership
                  </DropdownMenuItem>
                )}
                {canDelete && (
                  <DropdownMenuItem 
                    onClick={() => onDelete?.(safeProperty.id)}
                    className="text-red-600 focus:text-red-600"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Property
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-bold text-slate-800 line-clamp-1">
            {safeProperty.name}
          </CardTitle>
          <div className="flex items-center text-slate-600 text-sm">
            <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
            <span className="line-clamp-1">
              {safeProperty.address}
              {safeProperty.city && `, ${safeProperty.city}`}
            </span>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Badge variant="outline">{safeProperty.property_type?.charAt(0).toUpperCase() + safeProperty.property_type?.slice(1)}</Badge>
            {safeProperty.manager_id && managerName && (
                <Badge variant="secondary" className="flex items-center gap-1 text-xs font-medium">
                    <User className="w-3 h-3"/>
                    {managerName}
                </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0 space-y-4 flex-grow flex flex-col">
          <div className="grid grid-cols-2 gap-3 text-sm">
            {owner && (
              <div className="flex items-center text-slate-600">
                <User className="w-4 h-4 mr-2 flex-shrink-0" />
                <span className="truncate">{owner.name || 'Unknown Owner'}</span>
              </div>
            )}
            {building && (
              <div className="flex items-center text-slate-600">
                <Building2 className="w-4 h-4 mr-2 flex-shrink-0" />
                <span className="truncate">{building.name || 'Unknown Building'}</span>
              </div>
            )}
          </div>
          
          <div className="flex-grow">
            <div className="flex items-center text-sm text-slate-600 mb-2">
              <Users className="w-4 h-4 mr-2" />
              <span>Tenants ({propertyTenants.length} / {safeProperty.max_tenants})</span>
            </div>
            <div className="pl-6 text-sm text-slate-800">
              {propertyTenants.length > 0 ? (
                <ul className="list-disc list-inside">
                  {propertyTenants.slice(0, 2).map(t => <li key={t.id} className="truncate">{t.name}</li>)}
                  {propertyTenants.length > 2 && <li className="text-slate-500">...and {propertyTenants.length - 2} more</li>}
                </ul>
              ) : (
                <p className="text-slate-500 italic">No active tenants</p>
              )}
            </div>
          </div>
          
          {safeProperty.annual_rent > 0 && (
              <div className="mt-auto pt-4 border-t border-slate-100 flex justify-between items-end">
                <div>
                  <div className="text-sm text-slate-500">Monthly Rent</div>
                  <div className="text-lg font-bold text-slate-800">
                    {formatCurrency(monthlyRent, safeProperty.currency)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500">Annual</div>
                  <div className="text-sm font-semibold text-slate-600">
                    {formatCurrency(safeProperty.annual_rent, safeProperty.currency)}
                  </div>
                </div>
              </div>
          )}

          <div className="flex justify-between items-center pt-2 border-t border-slate-100 mt-auto">
            <Badge variant="outline" className="text-xs capitalize">
              {safeProperty.property_type.replace('_', ' ')}
            </Badge>
            
            <div className="flex gap-2">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="text-xs px-3 py-1 h-7"
              >
                <Link to={`${createPageUrl('PropertyDetail')}?id=${safeProperty.id}`}>
                  <Eye className="w-3 h-3 mr-1" />
                  Detailed View
                </Link>
              </Button>
              {canEdit && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit?.(safeProperty)}
                  className="text-xs px-3 py-1 h-7"
                >
                  <Edit className="w-3 h-3 mr-1" />
                  Edit
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
