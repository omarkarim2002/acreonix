import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, Edit, Trash2, Mail, Phone, Globe, FileText } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";

export default function ManagementCompanyCard({ company, onEdit, onDelete, isLoading }) {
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
                <Building2 className="w-5 h-5 text-slate-600" />
              </div>
              <div>
                <CardTitle className="text-slate-800 group-hover:text-slate-900 transition-colors">
                  {company.company_name}
                </CardTitle>
                {company.license_number && (
                  <p className="text-sm text-slate-600 mt-1">License: {company.license_number}</p>
                )}
              </div>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button variant="ghost" size="icon" onClick={() => onEdit(company)} className="h-8 w-8">
                <Edit className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => onDelete(company.id)} 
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
            {company.contact_email && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Mail className="w-4 h-4" />
                <span>{company.contact_email}</span>
              </div>
            )}
            {company.contact_phone && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Phone className="w-4 h-4" />
                <span>{company.contact_phone}</span>
              </div>
            )}
            {company.website && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Globe className="w-4 h-4" />
                <a href={company.website} target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 transition-colors">
                  {company.website}
                </a>
              </div>
            )}
          </div>

          {company.address && (
            <div className="pt-3 border-t border-slate-200">
              <p className="text-xs text-slate-600">{company.address}</p>
            </div>
          )}

          {company.description && (
            <div className="pt-3 border-t border-slate-200">
              <p className="text-xs text-slate-600 line-clamp-3">{company.description}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}