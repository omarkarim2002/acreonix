import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings, Edit, Trash2, Mail, Phone, Award, Eye, Briefcase, UserX } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

export default function PropertyManagerCard({ manager, onEdit, onDelete, onView, onAssignProperties, isLoading }) {
  if (isLoading) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200">
        <CardContent className="p-6">
          <div className="space-y-4">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-8 w-20" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="h-full"
    >
      <Card className="flex flex-col h-full bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 group">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg">
                <Settings className="w-6 h-6 text-slate-600" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-slate-800 group-hover:text-slate-900 transition-colors">
                  {manager.name}
                </CardTitle>
                {manager.company_id ? (
                    <Badge variant="outline" className="mt-1">Company</Badge>
                ) : (
                    <Badge variant="secondary" className="mt-1 bg-green-100 text-green-800">Independent</Badge>
                )}
              </div>
            </div>
             {!manager.is_active && <UserX className="w-5 h-5 text-red-500" title="Inactive" />}
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4 flex-grow">
          <div className="space-y-2">
            {manager.email && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Mail className="w-4 h-4" />
                <span>{manager.email}</span>
              </div>
            )}
            {manager.phone && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Phone className="w-4 h-4" />
                <span>{manager.phone}</span>
              </div>
            )}
            {manager.license_number && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Award className="w-4 h-4" />
                <span>License: {manager.license_number}</span>
              </div>
            )}
          </div>

          {manager.notes && (
            <div className="pt-3 border-t border-slate-200">
              <p className="text-xs text-slate-600 line-clamp-3">{manager.notes}</p>
            </div>
          )}
        </CardContent>
        <CardFooter className="border-t pt-4">
            <div className="flex gap-2 w-full">
                <Button variant="outline" size="sm" onClick={() => onView(manager)} className="flex-1">
                    <Eye className="w-4 h-4 mr-1" />
                    View
                </Button>
                 <Button variant="outline" size="sm" onClick={() => onAssignProperties(manager)} className="flex-1">
                    <Briefcase className="w-4 h-4 mr-1" />
                    Assign
                </Button>
                <Button variant="outline" size="icon" onClick={() => onEdit(manager)}>
                    <Edit className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => onDelete(manager)} className="text-red-500 hover:text-red-700">
                    <Trash2 className="w-4 h-4" />
                </Button>
            </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}