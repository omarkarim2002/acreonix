
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClipboardList, Edit, Trash2, Star, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function LeaseTemplateCard({ template, onEdit, onDelete }) {
  const getEnabledFieldsCount = () => {
    let count = 0;
    Object.values(template.template_fields || {}).forEach(section => {
      Object.values(section).forEach(field => {
        if (field) count++;
      });
    });
    return count + (template.custom_fields?.length || 0);
  };

  const getTopEnabledSections = () => {
    const sections = [];
    const sectionNames = {
      parties: 'Parties Info',
      property_details: 'Property Details',
      lease_terms: 'Lease Terms',
      financial_terms: 'Financial Terms',
      rules_and_restrictions: 'Rules & Restrictions',
      maintenance_and_repairs: 'Maintenance',
      legal_clauses: 'Legal Clauses'
    };

    Object.entries(template.template_fields || {}).forEach(([key, section]) => {
      const enabledCount = Object.values(section).filter(Boolean).length;
      if (enabledCount > 0) {
        sections.push({
          name: sectionNames[key] || key,
          count: enabledCount
        });
      }
    });

    return sections.slice(0, 3);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 h-full flex flex-col">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-start">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <ClipboardList className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  {template.template_name}
                  {template.is_default && (
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  )}
                </CardTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">
                    {getEnabledFieldsCount()} fields enabled
                  </Badge>
                  {template.is_default && (
                    <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                      Default
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 flex-grow">
          {/* Enabled Sections */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-slate-700">Included Sections:</h4>
            <div className="space-y-1">
              {getTopEnabledSections().map((section, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 flex items-center gap-2">
                    <CheckCircle className="w-3 h-3 text-green-500" />
                    {section.name}
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {section.count} fields
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Custom Fields */}
          {template.custom_fields && template.custom_fields.length > 0 && (
            <div className="pt-2 border-t border-slate-200">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <CheckCircle className="w-3 h-3 text-blue-500" />
                <span>{template.custom_fields.length} custom field{template.custom_fields.length !== 1 ? 's' : ''}</span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-4 border-t border-slate-200">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(template)}
              className="flex-1"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDelete(template.id)}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
