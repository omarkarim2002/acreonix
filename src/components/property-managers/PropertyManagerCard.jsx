import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings, Edit, Trash2, Building2, Mail, Phone, Award } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";

export default function PropertyManagerCard({ manager, onEdit, onDelete, isLoading }) {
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
    >
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 group">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg">
                <Settings className="w-5 h-5 text-slate-600" />
              </div>
              <div>
                <CardTitle className="text-slate-800 group-hover:text-slate-900 transition-colors">
                  {manager.name}
                </CardTitle>
                {manager.company && (
                  <p className="text-sm text-slate-600 mt-1">{manager.company}</p>
                )}
              </div>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button variant="ghost" size="icon" onClick={() => onEdit(manager)} className="h-8 w-8">
                <Edit className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => onDelete(manager.id)} 
                className="h-8 w-8 text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Contact Information */}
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
      </Card>
    </motion.div>
  );
}