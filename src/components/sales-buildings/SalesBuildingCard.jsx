import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Building, MoreVertical, Edit, Trash2, Eye, PlusCircle } from "lucide-react";

export default function SalesBuildingCard({ salesBuilding, propertyCount, onEdit, onDelete, onViewProperties, onAssignProperties }) {
  return (
    <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <div className="space-y-1">
          <CardTitle className="text-lg font-bold text-slate-800">{salesBuilding.name}</CardTitle>
          <p className="text-sm text-slate-500 truncate">{salesBuilding.address}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="flex-shrink-0">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(salesBuilding)}>
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onViewProperties(salesBuilding)}>
              <Eye className="w-4 h-4 mr-2" />
              View Properties
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAssignProperties(salesBuilding)}>
              <PlusCircle className="w-4 h-4 mr-2" />
              Assign Properties
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDelete(salesBuilding.id)} className="text-red-600">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="flex-grow">
        <img
          src={salesBuilding.image_url || `https://via.placeholder.com/400x200/F0F4F8/94A3B8?text=${encodeURIComponent(salesBuilding.name)}`}
          alt={salesBuilding.name}
          className="w-full h-40 object-cover rounded-lg"
        />
      </CardContent>
      <CardFooter className="bg-slate-50/70 p-4 border-t">
        <div className="flex items-center text-sm text-slate-600">
          <Building className="w-4 h-4 mr-2" />
          <span>{propertyCount} {propertyCount === 1 ? 'Property' : 'Properties'} for Sale</span>
        </div>
      </CardFooter>
    </Card>
  );
}