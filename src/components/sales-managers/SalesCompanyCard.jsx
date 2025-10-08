import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, Edit, Trash2, Mail, Phone, Globe, Briefcase } from "lucide-react";

export default function SalesCompanyCard({ company, onEdit, onDelete, managerCount }) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-shadow">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-slate-600" />
              {company.company_name}
            </CardTitle>
            {company.address && (
                <p className="text-sm text-slate-500">{company.address}</p>
            )}
          </div>
          <Badge variant={company.is_active ? "default" : "secondary"}>
            {company.is_active ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 mb-6 text-sm">
          {company.contact_email && (
            <div className="flex items-center gap-2 text-slate-600">
              <Mail className="w-4 h-4" />
              <a href={`mailto:${company.contact_email}`} className="hover:underline">{company.contact_email}</a>
            </div>
          )}
          {company.contact_phone && (
            <div className="flex items-center gap-2 text-slate-600">
              <Phone className="w-4 h-4" />
              <span>{company.contact_phone}</span>
            </div>
          )}
          {company.website && (
            <div className="flex items-center gap-2 text-slate-600">
              <Globe className="w-4 h-4" />
              <a href={company.website} target="_blank" rel="noopener noreferrer" className="hover:underline">{company.website}</a>
            </div>
          )}
        </div>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2 text-slate-600">
            <Briefcase className="w-4 h-4" />
            <span className="font-medium">{managerCount}</span>
            <span className="text-sm">Manager(s)</span>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onEdit(company)}>
              <Edit className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDelete(company.id)}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}