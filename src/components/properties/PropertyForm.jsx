
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format, parseISO } from "date-fns";
import { Building2, X, Upload, Trash2, File, Plus, Bell, Calendar as CalendarIcon, Coins, Percent } from "lucide-react";
import { motion } from "framer-motion";
import { PropertyOwner } from "@/api/entities";
import { PropertyManager } from "@/api/entities";
import { Building } from "@/api/entities";
import { UploadFile } from "@/api/integrations";
import { User } from "@/api/entities";
import { ImportantDate } from "@/api/entities";
import { formatCurrency } from "@/components/utils/currency";
import { toast } from "@/components/ui/use-toast";
import CommissionSetupModal from './CommissionSetupModal';
import { countries } from '../utils/countries'; // Import countries list

export default function PropertyForm({
  property,
  owners = [],
  buildings = [],
  managers = [],
  onSubmit,
  onCancel,
  onSaveCommission,
  managementFees = [],
}) {
  const getInitialFormData = useCallback(() => {
    return {
      name: property?.name || '',
      address: property?.address || '',
      city: property?.city || '',
      country: property?.country || '',
      owner_id: property?.owner_id || '', // Ensure empty string for 'None'
      manager_id: property?.manager_id || '', // Ensure empty string for 'None'
      ownership_type: property?.ownership_type || 'owned',
      description: property?.description || '',
      currency: property?.currency || 'USD',
      property_type: property?.property_type || 'apartment',
      status: property?.status || 'vacant',
      max_tenants: property?.max_tenants ? String(property.max_tenants) : '1', // Display as string, default to '1'
      attachments: property?.attachments || [],
      images: property?.images || [],
      custom_fields: property?.custom_fields || {},
      building_id: property?.building_id || '', // Ensure empty string for 'None'
      monthly_rent: property?.annual_rent ? String(property.annual_rent / 12) : '', // New: monthly_rent, converted from annual
      bedrooms: property?.bedrooms ? String(property.bedrooms) : '',
      bathrooms: property?.bathrooms ? String(property.bathrooms) : '',
      square_footage: property?.square_footage ? String(property.square_footage) : '',
      service_charge_amount: property?.service_charge_amount ? String(property.service_charge_amount) : '', // Display as string
      service_charge_frequency: property?.service_charge_frequency || 'monthly',
      service_charge_custom_months: property?.service_charge_custom_months ? String(property.service_charge_custom_months) : '1',
      service_charge_first_due_date: property?.service_charge_first_due_date || '',
      ground_rent_amount: property?.ground_rent_amount ? String(property.ground_rent_amount) : '', // Display as string
      ground_rent_frequency: property?.ground_rent_frequency || 'monthly',
      ground_rent_custom_months: property?.ground_rent_custom_months ? String(property.ground_rent_custom_months) : '1',
      ground_rent_first_due_date: property?.ground_rent_first_due_date || '',
    };
  }, [property]);

  const [formData, setFormData] = useState(getInitialFormData());

  const [currentUser, setCurrentUser] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [customFields, setCustomFields] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [rentChangeInfo, setRentChangeInfo] = useState(null); // This variable seems unused, keeping it as per original code structure
  const [isCommissionModalOpen, setIsCommissionModalOpen] = useState(false);

  useEffect(() => {
    // This useEffect now handles the full initialization/reset of formData based on the 'property' prop
    setFormData(getInitialFormData());

    // Handle custom fields parsing if property has them
    if (property?.custom_fields) {
      const fields = Object.entries(property.custom_fields).map(([key, value]) => ({
        id: Math.random().toString(36).substr(2, 9),
        name: key,
        // Ensure value is correctly extracted if it's an object { value, type, hasReminder }
        value: typeof value === 'object' && value !== null && 'value' in value ? value.value : value,
        type: typeof value === 'object' && value !== null && 'type' in value ? value.type : 'text',
        hasReminder: typeof value === 'object' && value !== null && 'hasReminder' in value ? value.hasReminder : false
      }));
      setCustomFields(fields);
    } else {
      setCustomFields([]); // Clear custom fields if no property or no custom_fields
    }
  }, [property, getInitialFormData]);

  useEffect(() => {
    loadCurrentUser();
  }, []);

  const loadCurrentUser = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
    } catch (error) {
      console.error("Error loading current user:", error);
    }
  };

  const handleReminderToggle = async (field) => {
    updateCustomField(field.id, { hasReminder: !field.hasReminder });
  };

  const createCalendarReminders = async (savedPropertyId, propertyName) => {
    for (const field of customFields) {
      if (field.hasReminder && field.type === 'date' && field.value) {
        try {
          const reminderDate = new Date(field.value);
          if (isNaN(reminderDate.getTime())) continue;

          const startDateTime = new Date(reminderDate);
          startDateTime.setHours(9, 0, 0, 0);

          const endDateTime = new Date(reminderDate);
          endDateTime.setHours(10, 0, 0, 0);

          const relatedEntityId = `property_${savedPropertyId}_${field.name}`;
          const existingReminders = await ImportantDate.filter({
            related_entity_id: relatedEntityId,
            created_by_user: currentUser?.email
          });

          const reminderData = {
            title: `${field.name} - ${propertyName}`,
            date: reminderDate.toISOString().split('T')[0],
            start_time: "09:00",
            end_time: "10:00",
            start_DateTime: startDateTime.toISOString(),
            end_DateTime: endDateTime.toISOString(),
            type: 'custom',
            description: `Reminder for ${field.name} on ${field.value} for property ${propertyName}`,
            related_entity_id: relatedEntityId,
            related_entity_type: 'property',
            is_completed: false,
            created_by_user: currentUser?.email
          };

          if (existingReminders.length > 0) {
            await ImportantDate.update(existingReminders[0].id, reminderData);
          } else {
            await ImportantDate.create(reminderData);
          }
        } catch (error) {
          console.error(`Error creating calendar reminder for ${field.name}:`, error);
          toast({
            title: "Reminder creation failed",
            description: `Could not set reminder for ${field.name}.`,
            variant: "destructive",
          });
        }
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const customFieldsObject = {};
    customFields.forEach(field => {
      customFieldsObject[field.name] = {
        value: field.value,
        type: field.type,
        hasReminder: field.hasReminder
      };
    });

    // Convert monthly rent to annual rent for consistent storage
    const monthlyRentValue = parseFloat(formData.monthly_rent);
    const annualRentForSubmission = !isNaN(monthlyRentValue) ? monthlyRentValue * 12 : 0;

    const submissionData = {
      ...formData,
      annual_rent: annualRentForSubmission,
      monthly_rent: undefined, // Remove this field as it's not stored in the backend
      service_charge_amount: formData.service_charge_amount ? parseFloat(formData.service_charge_amount) : null,
      ground_rent_amount: formData.ground_rent_amount ? parseFloat(formData.ground_rent_amount) : null,
      max_tenants: formData.max_tenants ? parseInt(formData.max_tenants) : 1,
      bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : null,
      bathrooms: formData.bathrooms ? parseFloat(formData.bathrooms) : null,
      square_footage: formData.square_footage ? parseFloat(formData.square_footage) : null,
      service_charge_custom_months: formData.service_charge_custom_months ? parseInt(formData.service_charge_custom_months) : 1,
      ground_rent_custom_months: formData.ground_rent_custom_months ? parseInt(formData.ground_rent_custom_months) : 1,
      custom_fields: customFieldsObject,
      created_by_user: currentUser?.email,
      building_id: formData.building_id === "" ? null : formData.building_id,
      owner_id: formData.owner_id === "" ? null : formData.owner_id,
      manager_id: formData.manager_id === "" ? null : formData.manager_id,
      // Ensure empty string dates are null
      service_charge_first_due_date: formData.service_charge_first_due_date === "" ? null : formData.service_charge_first_due_date,
      ground_rent_first_due_date: formData.ground_rent_first_due_date === "" ? null : formData.ground_rent_first_due_date,
    };

    // Remove any fields from submissionData that should not be sent or are undefined
    Object.keys(submissionData).forEach(key => {
        if (submissionData[key] === undefined) {
            delete submissionData[key];
        }
    });

    try {
        await onSubmit(submissionData, createCalendarReminders);
    } catch (error) {
        console.error("Error in form submission:", error);
        toast({
            title: "Error",
            description: "Failed to save property. Please try again.",
            variant: "destructive"
        });
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (files, type = 'attachments') => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      for (const file of files) {
        const { file_url } = await UploadFile({ file });
        const attachment = {
          name: file.name,
          url: file_url,
          type: file.type
        };
        setFormData(prev => ({
          ...prev,
          [type]: [...(prev[type] || []), attachment]
        }));
      }
      toast({
        title: "Upload Successful",
        description: "Your files have been uploaded.",
      });
    } catch (error) {
      console.error("Error uploading files:", error);
      toast({
        title: "Upload Failed",
        description: "There was an error uploading your files. Please try again.",
        variant: "destructive",
      });
    }
    setIsUploading(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e, type = 'attachments') => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    handleFileUpload(files, type);
  };

  const removeFile = (index, type = 'attachments') => {
    setFormData(prev => ({
      ...prev,
      [type]: prev[type].filter((_, i) => i !== index)
    }));
  };

  const addCustomField = () => {
    const newField = {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      value: '',
      type: 'text',
      hasReminder: false
    };
    setCustomFields(prev => [...prev, newField]);
  };

  const updateCustomField = (id, updates) => {
    setCustomFields(prev => prev.map(field =>
      field.id === id ? { ...field, ...updates } : field
    ));
  };

  const removeCustomField = (id) => {
    setCustomFields(prev => prev.filter(field => field.id !== id));
  };

  const handleCommissionSave = async (commissionData) => {
    await onSaveCommission(commissionData);
    setIsCommissionModalOpen(false); // Close modal on save
  };

  // Find the current commission for this property and manager
  const currentCommission = managementFees.find(
    (fee) => fee.property_id === (property?.id || null) && fee.manager_id === formData.manager_id
  );

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-xl mb-8">
          <CardHeader className="pb-4">
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2 text-slate-800">
                <Building2 className="w-5 h-5 text-slate-600" />
                {property ? 'Edit Property' : 'New Property'}
              </CardTitle>
              <Button variant="ghost" size="icon" onClick={onCancel}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>

          <form onSubmit={handleSubmit} className="space-y-8">
            <CardContent className="space-y-6">
              {/* Basic Information */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Property Name *</Label>
                  <Input
                    id="name"
                    value={formData.name || ''}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Sunset Apartment"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="building_id">Building (Optional)</Label>
                  <Select value={formData.building_id || ''} onValueChange={(value) => handleChange('building_id', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Assign to a building" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>None</SelectItem> {/* Use empty string for 'None' */}
                      {Array.isArray(buildings) && buildings.map(building => (
                        <SelectItem key={building.id} value={building.id}>{building.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="property_type">Property Type</Label>
                  <Select value={formData.property_type || ''} onValueChange={(value) => handleChange('property_type', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="apartment">Apartment</SelectItem>
                      <SelectItem value="house">House</SelectItem>
                      <SelectItem value="condo">Condo</SelectItem>
                      <SelectItem value="townhouse">Townhouse</SelectItem>
                      <SelectItem value="commercial">Commercial</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={formData.status || ''} onValueChange={(value) => handleChange('status', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="occupied">Occupied</SelectItem>
                      <SelectItem value="vacant">Vacant</SelectItem>
                      <SelectItem value="maintenance">Under Maintenance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Address */}
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address || ''}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="123 Main Street"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={formData.city || ''}
                    onChange={(e) => handleChange('city', e.target.value)}
                    placeholder="Anytown"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Select value={formData.country || ''} onValueChange={(value) => handleChange('country', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a country" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>None</SelectItem> {/* Use empty string for 'None' */}
                      {countries.map(country => (
                        <SelectItem key={country.code} value={country.name}>
                          {country.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Property Details Section */}
              <div className="space-y-4 border-t border-slate-200 pt-6">
                <h3 className="text-lg font-semibold text-slate-700 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-slate-500" />
                  Property Details
                </h3>
                
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="bedrooms">Bedrooms</Label>
                    <Input
                      id="bedrooms"
                      type="number"
                      min="0"
                      value={formData.bedrooms || ''}
                      onChange={(e) => handleChange('bedrooms', e.target.value)}
                      placeholder="e.g., 3"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bathrooms">Bathrooms</Label>
                    <Input
                      id="bathrooms"
                      type="number"
                      min="0"
                      step="0.5"
                      value={formData.bathrooms || ''}
                      onChange={(e) => handleChange('bathrooms', e.target.value)}
                      placeholder="e.g., 2.5"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="square_footage">Square Footage</Label>
                    <Input
                      id="square_footage"
                      type="number"
                      min="0"
                      value={formData.square_footage || ''}
                      onChange={(e) => handleChange('square_footage', e.target.value)}
                      placeholder="e.g., 1200"
                    />
                  </div>
                </div>
              </div>

              {/* Ownership and Management */}
              <div className="grid md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="ownership_type">Ownership Type</Label>
                  <Select
                    value={formData.ownership_type || "owned"}
                    onValueChange={(value) => handleChange("ownership_type", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select ownership type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="owned">Owned</SelectItem>
                      <SelectItem value="managing">Managing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="owner_id">Property Owner *</Label>
                  <Select value={formData.owner_id || ''} onValueChange={(value) => handleChange('owner_id', value)} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select property owner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>None</SelectItem> {/* Use empty string for 'None' */}
                      {Array.isArray(owners) && owners.map(owner => (
                        <SelectItem key={owner.id} value={owner.id}>{owner.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max_tenants">Maximum Number of Tenants</Label>
                  <Input
                    id="max_tenants"
                    type="number"
                    min="1"
                    value={formData.max_tenants || 1}
                    onChange={(e) => handleChange('max_tenants', parseInt(e.target.value) || 1)}
                    placeholder="1"
                  />
                </div>
              </div>

              {/* Management Section - Only show if ownership type is managing */}
              {formData.ownership_type === 'managing' && (
                <div className="grid md:grid-cols-2 gap-6 items-end">
                  <div className="space-y-2">
                    <Label htmlFor="manager_id">Property Manager</Label>
                    <Select value={formData.manager_id || ''} onValueChange={(value) => handleChange('manager_id', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Assign a manager" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={null}>None</SelectItem> {/* Use empty string for 'None' */}
                        {Array.isArray(managers) && managers.map(manager => (
                          <SelectItem key={manager.id} value={manager.id}>{manager.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {formData.manager_id && (
                    <div className="space-y-2">
                      <Button type="button" variant="outline" onClick={() => setIsCommissionModalOpen(true)}>
                        <Percent className="w-4 h-4 mr-2" />
                        {currentCommission ? 'Edit Commission' : 'Set Commission'}
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* Financial Details */}
              <div className="space-y-4 border-t border-slate-200 pt-6">
                <h3 className="text-lg font-semibold text-slate-700 flex items-center gap-2">
                  <Coins className="w-5 h-5 text-slate-500" />
                  Financial Details
                </h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="monthly_rent">Monthly Rent Amount *</Label> {/* Changed to monthly_rent */}
                    <Input
                      id="monthly_rent"
                      type="number"
                      step="0.01"
                      value={formData.monthly_rent || ''} // Bound to monthly_rent
                      onChange={(e) => handleChange('monthly_rent', e.target.value)} // Changed to monthly_rent
                      placeholder="e.g., 1200.00"
                      required
                    />
                    <p className="text-xs text-slate-500">
                      Enter the monthly rent amount. This will be used for lease agreements and rent transactions.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currency">Currency</Label>
                    <Select value={formData.currency || ''} onValueChange={(value) => handleChange('currency', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="GBP">GBP (£)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                        <SelectItem value="AED">AED (د.إ)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2 pt-4">
                  <h4 className="font-medium text-slate-600">Recurring Expenses (Optional)</h4>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border rounded-lg bg-slate-50/50">
                    <div className="space-y-2">
                      <Label htmlFor="service_charge_amount">Service Charge</Label>
                      <Input
                        id="service_charge_amount"
                        name="service_charge_amount"
                        type="number"
                        value={formData.service_charge_amount || ''}
                        onChange={(e) => handleChange('service_charge_amount', e.target.value)}
                        placeholder="e.g., 150"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="service_charge_frequency">Frequency</Label>
                      <Select value={formData.service_charge_frequency || ''} onValueChange={(value) => handleChange('service_charge_frequency', value)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="quarterly">Quarterly (3 months)</SelectItem>
                          <SelectItem value="bi-annually">Bi-annually (6 months)</SelectItem>
                          <SelectItem value="annually">Annually</SelectItem>
                          <SelectItem value="custom">Custom</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {formData.service_charge_frequency === 'custom' && (
                      <div className="space-y-2">
                        <Label htmlFor="service_charge_custom_months">Every X Months</Label>
                        <Input
                          id="service_charge_custom_months"
                          type="number"
                          min="1"
                          max="24"
                          value={formData.service_charge_custom_months || 1}
                          onChange={(e) => handleChange('service_charge_custom_months', e.target.value)}
                          placeholder="e.g., 2"
                        />
                      </div>
                    )}
                    <div className="space-y-2">
                      <Label htmlFor="service_charge_first_due_date">First Due Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant={"outline"}
                            className={`w-full justify-start text-left font-normal ${!formData.service_charge_first_due_date && "text-muted-foreground"}`}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {formData.service_charge_first_due_date ? format(new Date(formData.service_charge_first_due_date + 'T00:00:00'), "PPP") : <span>Pick a date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={formData.service_charge_first_due_date ? new Date(formData.service_charge_first_due_date + 'T00:00:00') : null}
                            onSelect={(date) => {
                              if (date) {
                                const year = date.getFullYear();
                                const month = String(date.getMonth() + 1).padStart(2, '0');
                                const day = String(date.getDate()).padStart(2, '0');
                                handleChange('service_charge_first_due_date', `${year}-${month}-${day}`);
                              }
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border rounded-lg bg-slate-50/50">
                    <div className="space-y-2">
                      <Label htmlFor="ground_rent_amount">Ground Rent</Label>
                      <Input
                        id="ground_rent_amount"
                        name="ground_rent_amount"
                        type="number"
                        value={formData.ground_rent_amount || ''}
                        onChange={(e) => handleChange('ground_rent_amount', e.target.value)}
                        placeholder="e.g., 500"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ground_rent_frequency">Frequency</Label>
                      <Select value={formData.ground_rent_frequency || ''} onValueChange={(value) => handleChange('ground_rent_frequency', value)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="quarterly">Quarterly (3 months)</SelectItem>
                          <SelectItem value="bi-annually">Bi-annually (6 months)</SelectItem>
                          <SelectItem value="annually">Annually</SelectItem>
                          <SelectItem value="custom">Custom</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {formData.ground_rent_frequency === 'custom' && (
                      <div className="space-y-2">
                        <Label htmlFor="ground_rent_custom_months">Every X Months</Label>
                        <Input
                          id="ground_rent_custom_months"
                          type="number"
                          min="1"
                          max="24"
                          value={formData.ground_rent_custom_months || 1}
                          onChange={(e) => handleChange('ground_rent_custom_months', e.target.value)}
                          placeholder="e.g., 2"
                        />
                      </div>
                    )}
                    <div className="space-y-2">
                      <Label htmlFor="ground_rent_first_due_date">First Due Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant={"outline"}
                            className={`w-full justify-start text-left font-normal ${!formData.ground_rent_first_due_date && "text-muted-foreground"}`}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {formData.ground_rent_first_due_date ? format(new Date(formData.ground_rent_first_due_date + 'T00:00:00'), "PPP") : <span>Pick a date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={formData.ground_rent_first_due_date ? new Date(formData.ground_rent_first_due_date + 'T00:00:00') : null}
                            onSelect={(date) => {
                              if (date) {
                                const year = date.getFullYear();
                                const month = String(date.getMonth() + 1).padStart(2, '0');
                                const day = String(date.getDate()).padStart(2, '0');
                                handleChange('ground_rent_first_due_date', `${year}-${month}-${day}`);
                              }
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label>Custom Fields</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addCustomField}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Field
                  </Button>
                </div>
                {customFields.map((field) => (
                  <div key={field.id} className="flex gap-2 items-end">
                    <div className="flex-1">
                      <Label>Field Name</Label>
                      <Input
                        value={field.name}
                        onChange={(e) => updateCustomField(field.id, { name: e.target.value })}
                        placeholder="Field name"
                      />
                    </div>
                    <div className="flex-1">
                      <Label>Type</Label>
                      <Select value={field.type} onValueChange={(value) => updateCustomField(field.id, { type: value, value: '' })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="text">Text</SelectItem>
                          <SelectItem value="number">Number</SelectItem>
                          <SelectItem value="date">Date</SelectItem>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="phone">Phone</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex-1">
                      <Label>Value</Label>
                      <Input
                        type={field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : 'text'}
                        value={field.value}
                        onChange={(e) => updateCustomField(field.id, { value: e.target.value })}
                        placeholder="Field value"
                      />
                    </div>
                    {field.type === 'date' && (
                      <Button
                        type="button"
                        variant={field.hasReminder ? "default" : "outline"}
                        size="icon"
                        onClick={() => handleReminderToggle(field)}
                        title={field.hasReminder ? "Reminder set" : "Add reminder"}
                      >
                        <Bell className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeCustomField(field.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label>Property Documents</Label>
                  <div className="relative">
                    <input
                      type="file"
                      multiple
                      onChange={(e) => handleFileUpload(Array.from(e.target.files), 'attachments')}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      disabled={isUploading}
                    />
                    <Button type="button" variant="outline" disabled={isUploading}>
                      <Upload className="w-4 h-4 mr-2" />
                      {isUploading ? 'Uploading...' : 'Upload Document'}
                    </Button>
                  </div>
                </div>

                <div
                  className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                    isDragOver ? 'border-blue-400 bg-blue-50' : 'border-slate-300 bg-slate-50'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, 'attachments')}
                >
                  <Upload className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                  <p className="text-sm text-slate-600">
                    Drag and drop documents here, or click the upload button above
                  </p>
                </div>

                {formData.attachments && formData.attachments.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {formData.attachments.map((attachment, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <File className="w-4 h-4 text-slate-500" />
                          <span className="text-sm text-slate-700 truncate">{attachment.name}</span>
                        </div>
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeFile(index, 'attachments')} className="h-6 w-6 text-red-500 hover:text-red-700">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label>Property Images</Label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => handleFileUpload(Array.from(e.target.files), 'images')}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      disabled={isUploading}
                    />
                    <Button type="button" variant="outline" disabled={isUploading}>
                      <Upload className="w-4 h-4 mr-2" />
                      {isUploading ? 'Uploading...' : 'Upload Image'}
                    </Button>
                  </div>
                </div>

                <div
                  className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                    isDragOver ? 'border-green-400 bg-green-50' : 'border-slate-300 bg-slate-50'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, 'images')}
                >
                  <Upload className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                  <p className="text-sm text-slate-600">
                    Drag and drop images here, or click the upload button above
                  </p>
                </div>

                {formData.images && formData.images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {formData.images.map((image, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={image.url}
                          alt={image.name}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          onClick={() => removeFile(index, 'images')}
                          className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description || ''}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="Property details, amenities, special features..."
                  rows={4}
                />
              </div>
            </CardContent>

            <CardFooter className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
              <Button type="submit" className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600">{property ? 'Update Property' : 'Create Property'}</Button>
            </CardFooter>
          </form>
        </Card>
      </motion.div>
      <CommissionSetupModal
        isOpen={isCommissionModalOpen}
        onClose={() => setIsCommissionModalOpen(false)}
        onSubmit={handleCommissionSave}
        commission={currentCommission}
        propertyId={property?.id}
        managerId={formData.manager_id}
      />
    </>
  );
}
