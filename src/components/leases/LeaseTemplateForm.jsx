
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ClipboardList, X, Plus, Trash2 } from "lucide-react"; // Changed Template to ClipboardList
import { motion } from "framer-motion";

export default function LeaseTemplateForm({ template, onSubmit, onCancel }) {
  const [formData, setFormData] = useState(template || {
    template_name: '',
    template_fields: {
      parties: {
        landlord_name: true,
        landlord_address: true,
        tenant_name: true,
        tenant_address: true
      },
      property_details: {
        property_address: true,
        property_description: true,
        furnished_status: true,
        parking_details: false
      },
      lease_terms: {
        lease_start_date: true,
        lease_end_date: true,
        lease_duration: true,
        renewal_options: true,
        early_termination: true
      },
      financial_terms: {
        monthly_rent: true,
        security_deposit: true,
        late_fees: true,
        utilities_responsibility: true,
        payment_method: true,
        rent_due_date: true
      },
      rules_and_restrictions: {
        pets_policy: true,
        smoking_policy: true,
        guest_policy: false,
        noise_restrictions: false,
        alterations_policy: true
      },
      maintenance_and_repairs: {
        landlord_responsibilities: true,
        tenant_responsibilities: true,
        emergency_contacts: true,
        maintenance_request_process: true
      },
      legal_clauses: {
        governing_law: true,
        dispute_resolution: true,
        eviction_procedures: true,
        liability_limitations: false
      }
    },
    custom_fields: [],
    is_default: false
  });

  const [customFields, setCustomFields] = useState(template?.custom_fields || []);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      custom_fields: customFields
    });
  };

  const handleFieldToggle = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      template_fields: {
        ...prev.template_fields,
        [section]: {
          ...prev.template_fields[section],
          [field]: value
        }
      }
    }));
  };

  const addCustomField = () => {
    setCustomFields([...customFields, {
      field_name: '',
      field_type: 'text',
      required: false,
      description: ''
    }]);
  };

  const removeCustomField = (index) => {
    setCustomFields(customFields.filter((_, i) => i !== index));
  };

  const updateCustomField = (index, field, value) => {
    const updated = [...customFields];
    updated[index][field] = value;
    setCustomFields(updated);
  };

  const fieldSections = [
    {
      key: 'parties',
      title: 'Parties Information',
      fields: [
        { key: 'landlord_name', label: 'Landlord Name' },
        { key: 'landlord_address', label: 'Landlord Address' },
        { key: 'tenant_name', label: 'Tenant Name' },
        { key: 'tenant_address', label: 'Tenant Address' }
      ]
    },
    {
      key: 'property_details',
      title: 'Property Details',
      fields: [
        { key: 'property_address', label: 'Property Address' },
        { key: 'property_description', label: 'Property Description' },
        { key: 'furnished_status', label: 'Furnished Status' },
        { key: 'parking_details', label: 'Parking Details' }
      ]
    },
    {
      key: 'lease_terms',
      title: 'Lease Terms',
      fields: [
        { key: 'lease_start_date', label: 'Lease Start Date' },
        { key: 'lease_end_date', label: 'Lease End Date' },
        { key: 'lease_duration', label: 'Lease Duration' },
        { key: 'renewal_options', label: 'Renewal Options' },
        { key: 'early_termination', label: 'Early Termination Clause' }
      ]
    },
    {
      key: 'financial_terms',
      title: 'Financial Terms',
      fields: [
        { key: 'monthly_rent', label: 'Monthly Rent' },
        { key: 'security_deposit', label: 'Security Deposit' },
        { key: 'late_fees', label: 'Late Fees' },
        { key: 'utilities_responsibility', label: 'Utilities Responsibility' },
        { key: 'payment_method', label: 'Payment Method' },
        { key: 'rent_due_date', label: 'Rent Due Date' }
      ]
    },
    {
      key: 'rules_and_restrictions',
      title: 'Rules & Restrictions',
      fields: [
        { key: 'pets_policy', label: 'Pets Policy' },
        { key: 'smoking_policy', label: 'Smoking Policy' },
        { key: 'guest_policy', label: 'Guest Policy' },
        { key: 'noise_restrictions', label: 'Noise Restrictions' },
        { key: 'alterations_policy', label: 'Alterations Policy' }
      ]
    },
    {
      key: 'maintenance_and_repairs',
      title: 'Maintenance & Repairs',
      fields: [
        { key: 'landlord_responsibilities', label: 'Landlord Responsibilities' },
        { key: 'tenant_responsibilities', label: 'Tenant Responsibilities' },
        { key: 'emergency_contacts', label: 'Emergency Contacts' },
        { key: 'maintenance_request_process', label: 'Maintenance Request Process' }
      ]
    },
    {
      key: 'legal_clauses',
      title: 'Legal Clauses',
      fields: [
        { key: 'governing_law', label: 'Governing Law' },
        { key: 'dispute_resolution', label: 'Dispute Resolution' },
        { key: 'eviction_procedures', label: 'Eviction Procedures' },
        { key: 'liability_limitations', label: 'Liability Limitations' }
      ]
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="bg-white/95 backdrop-blur-sm border-slate-200 shadow-xl">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2 text-slate-800">
              <ClipboardList className="w-5 h-5 text-slate-600" /> {/* Changed Template to ClipboardList */}
              {template ? 'Edit Lease Template' : 'Create New Lease Template'}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {/* Template Name */}
            <div className="space-y-2">
              <Label htmlFor="template_name">Template Name *</Label>
              <Input
                id="template_name"
                value={formData.template_name}
                onChange={(e) => setFormData(prev => ({ ...prev, template_name: e.target.value }))}
                placeholder="Standard Residential Lease"
                required
              />
            </div>

            {/* Default Template Checkbox */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_default"
                checked={formData.is_default}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_default: checked }))}
              />
              <Label htmlFor="is_default">Set as default template</Label>
            </div>

            {/* Template Fields */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-slate-800">Template Fields</h3>
              {fieldSections.map(section => (
                <Card key={section.key} className="border-slate-200">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">{section.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      {section.fields.map(field => (
                        <div key={field.key} className="flex items-center space-x-2">
                          <Checkbox
                            id={`${section.key}_${field.key}`}
                            checked={formData.template_fields[section.key][field.key]}
                            onCheckedChange={(checked) => handleFieldToggle(section.key, field.key, checked)}
                          />
                          <Label htmlFor={`${section.key}_${field.key}`} className="text-sm">
                            {field.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Custom Fields */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-slate-800">Custom Fields</h3>
                <Button type="button" variant="outline" size="sm" onClick={addCustomField}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Custom Field
                </Button>
              </div>

              {customFields.map((field, index) => (
                <Card key={index} className="border-slate-200">
                  <CardContent className="p-4">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <Label>Field Name</Label>
                        <Input
                          value={field.field_name}
                          onChange={(e) => updateCustomField(index, 'field_name', e.target.value)}
                          placeholder="Emergency Contact"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Field Type</Label>
                        <Select
                          value={field.field_type}
                          onValueChange={(value) => updateCustomField(index, 'field_type', value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="text">Text</SelectItem>
                            <SelectItem value="number">Number</SelectItem>
                            <SelectItem value="date">Date</SelectItem>
                            <SelectItem value="boolean">Yes/No</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2 mb-4">
                      <Label>Description</Label>
                      <Input
                        value={field.description}
                        onChange={(e) => updateCustomField(index, 'description', e.target.value)}
                        placeholder="Contact information for emergencies"
                      />
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          checked={field.required}
                          onCheckedChange={(checked) => updateCustomField(index, 'required', checked)}
                        />
                        <Label>Required field</Label>
                      </div>
                      <Button type="button" variant="ghost" size="sm" onClick={() => removeCustomField(index)}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-3 pt-6">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600">
              {template ? 'Update Template' : 'Create Template'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </motion.div>
  );
}
