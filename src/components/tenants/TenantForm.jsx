
import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { format, parseISO, addMonths } from "date-fns";
import { Building2, X, Upload, Trash2, File, Plus, Bell, Calendar as CalendarIcon, DollarSign, Users, AlertCircle, UserPlus } from "lucide-react";
import { motion } from "framer-motion";
import { UploadFile } from "@/api/integrations";
import { User } from "@/api/entities";
import { ImportantDate } from "@/api/entities";
import LeaseCreationPrompt from './LeaseCreationPrompt';

export default function TenantForm({ tenant, properties, existingTenants = [], onSubmit, onCancel }) {
  // Memoize safeExistingTenants to prevent unnecessary re-renders
  const safeExistingTenants = useMemo(() => {
    return existingTenants || [];
  }, [existingTenants]);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    emergency_contact: '',
    occupation: '',
    monthly_income: '',
    lease_start: '',
    lease_end: '',
    security_deposit: '',
    security_deposit_currency: 'USD',
    property_id: '',
    is_primary_tenant: true,
    has_shared_lease: false,
    individual_rent_amount: '',
    creates_separate_transactions: false,
    notes: '',
    attachments: [],
    custom_fields: {},
    messaging_permissions: {
      can_message_owner: true,
      can_message_manager: false
    },
    rent_frequency: 'monthly',
    rent_due_day: 1,
    rent_payment_method: 'bank_transfer'
  });

  const [currentUser, setCurrentUser] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [customFields, setCustomFields] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [showLeaseOptions, setShowLeaseOptions] = useState(false);
  const [primaryTenantInfo, setPrimaryTenantInfo] = useState(null);
  // New state variables for Lease Creation Prompt
  const [showLeasePrompt, setShowLeasePrompt] = useState(false);
  const [createdTenantData, setCreatedTenantData] = useState(null); // Renamed from createdTenant
  const [selectedPropertyData, setSelectedPropertyData] = useState(null); // Renamed from selectedProperty

  useEffect(() => {
    loadUser();
    if (tenant) {
      const tenantData = {
        ...tenant,
        lease_start: tenant.lease_start ? format(parseISO(tenant.lease_start), 'yyyy-MM-dd') : '',
        lease_end: tenant.lease_end ? format(parseISO(tenant.lease_end), 'yyyy-MM-dd') : '',
        monthly_income: tenant.monthly_income || '',
        security_deposit: tenant.security_deposit || '',
        attachments: tenant.attachments || [],
        custom_fields: tenant.custom_fields || {},
        is_primary_tenant: tenant.is_primary_tenant ?? true,
        has_shared_lease: tenant.has_shared_lease ?? false,
        individual_rent_amount: tenant.individual_rent_amount || '',
        creates_separate_transactions: tenant.creates_separate_transactions ?? false,
        messaging_permissions: tenant.messaging_permissions || {
          can_message_owner: true,
          can_message_manager: false
        },
        rent_frequency: tenant.rent_frequency || 'monthly',
        rent_due_day: tenant.rent_due_day || 1,
        rent_payment_method: tenant.rent_payment_method || 'bank_transfer'
      };
      setFormData(tenantData);

      if (tenant.custom_fields) {
        const fields = Object.entries(tenant.custom_fields).map(([key, value]) => ({
          id: Math.random().toString(36).substr(2, 9),
          name: key,
          value: value.value || value,
          type: value.type || 'text',
          hasReminder: value.hasReminder || false
        }));
        setCustomFields(fields);
      }
    }
  }, [tenant]);

  useEffect(() => {
    if (formData.property_id && !tenant) {
      const propertyTenants = safeExistingTenants.filter(t =>
        t.property_id === formData.property_id && t.status === 'active'
      );

      if (propertyTenants.length > 0) {
        setShowLeaseOptions(true);
        setPrimaryTenantInfo(propertyTenants[0]);
      } else {
        setShowLeaseOptions(false);
        setPrimaryTenantInfo(null);
        setFormData(prev => ({
          ...prev,
          is_primary_tenant: true,
          has_shared_lease: false,
          creates_separate_transactions: true
        }));
      }
    } else if (tenant) {
      const propertyTenants = safeExistingTenants.filter(t =>
        t.property_id === formData.property_id && t.status === 'active' && t.id !== tenant.id
      );
      if (propertyTenants.length > 0) {
        setShowLeaseOptions(true);
        setPrimaryTenantInfo(propertyTenants[0]);
      }
    }
  }, [formData.property_id, safeExistingTenants, tenant]);

  const loadUser = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSharedLeaseChange = (checked) => {
    setFormData(prev => {
      const newState = {
        ...prev,
        has_shared_lease: checked,
        creates_separate_transactions: !checked,
        is_primary_tenant: !checked
      };

      if (checked && primaryTenantInfo) {
        newState.lease_start = primaryTenantInfo.lease_start ? format(parseISO(primaryTenantInfo.lease_start), 'yyyy-MM-dd') : '';
        newState.lease_end = primaryTenantInfo.lease_end ? format(parseISO(primaryTenantInfo.lease_end), 'yyyy-MM-dd') : '';
        newState.individual_rent_amount = '';
      } else if (!checked && primaryTenantInfo) {
        newState.lease_start = '';
        newState.lease_end = '';
      }
      return newState;
    });
  };

  const handleFileUpload = async (files) => {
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
          attachments: [...(prev.attachments || []), attachment]
        }));
      }
    } catch (error) {
      console.error("Error uploading files:", error);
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

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    handleFileUpload(files);
  };

  const removeFile = (index) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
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
    setCustomFields(prev => prev.map(field => {
      if (field.id === id) {
        const updatedField = { ...field, ...updates };
        if (updates.type && updates.type !== field.type) {
          updatedField.value = '';
        }
        return updatedField;
      }
      return field;
    }));
  };

  const removeCustomField = (id) => {
    setCustomFields(prev => prev.filter(field => field.id !== id));
  };

  const handleReminderToggle = (field) => {
    updateCustomField(field.id, { hasReminder: !field.hasReminder });
  };

  const createCalendarReminders = async (savedTenantId, tenantName) => {
    for (const field of customFields) {
      if (field.hasReminder && field.type === 'date' && field.value) {
        try {
          const reminderDate = new Date(field.value);
          if (isNaN(reminderDate.getTime())) continue;

          const startDateTime = new Date(reminderDate);
          startDateTime.setHours(9, 0, 0, 0);
          
          const endDateTime = new Date(reminderDate);
          endDateTime.setHours(10, 0, 0, 0);

          const relatedEntityId = `tenant_${savedTenantId}_customfield_${field.name.replace(/\s/g, '_')}`;
          
          const existingReminders = await ImportantDate.filter({
            related_entity_id: relatedEntityId,
            created_by_user: currentUser?.email
          });

          const reminderData = {
            title: `${field.name} for ${tenantName}`,
            date: format(reminderDate, 'yyyy-MM-dd'),
            start_time: "09:00",
            end_time: "10:00",
            start_DateTime: startDateTime.toISOString(),
            end_DateTime: endDateTime.toISOString(),
            type: 'custom',
            description: `Reminder for custom field "${field.name}" with value "${field.value}" for tenant ${tenantName}`,
            related_entity_id: relatedEntityId,
            related_entity_type: 'tenant',
            is_completed: false,
            created_by_user: currentUser?.email
          };

          if (existingReminders.length > 0) {
            await ImportantDate.update(existingReminders[0].id, reminderData);
          } else {
            await ImportantDate.create(reminderData);
          }
        } catch (error) {
          console.error(`Error creating calendar reminder for custom field "${field.name}":`, error);
        }
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Prepare custom fields object
    const customFieldsObject = customFields.reduce((acc, field) => {
      if (field.name) { // Only add if field has a name
        acc[field.name] = {
          value: field.value,
          type: field.type,
          hasReminder: field.hasReminder
        };
      }
      return acc;
    }, {});

    const property = properties.find(p => p.id === formData.property_id);

    let finalIndividualRentAmount = parseFloat(formData.individual_rent_amount) || 0;
    // If individual_rent_amount is empty AND it's a separate lease (HMO) AND property annual_rent exists
    if (!finalIndividualRentAmount && !formData.has_shared_lease && property && property.annual_rent) {
      finalIndividualRentAmount = property.annual_rent / 12;
    }
    
    const submissionData = {
      ...formData,
      monthly_income: parseFloat(formData.monthly_income) || 0,
      security_deposit: parseFloat(formData.security_deposit) || 0,
      individual_rent_amount: finalIndividualRentAmount,
      rent_due_day: parseInt(formData.rent_due_day) || 1,
      custom_fields: customFieldsObject,
      created_by_user: currentUser?.email
    };
    
    try {
      const result = await onSubmit(submissionData); // onSubmit is expected to return { success: boolean, tenant?: TenantObject }
      
      if (result && result.success) {
        // Call createCalendarReminders here as it's no longer passed to onSubmit directly
        if (result.tenant) {
          await createCalendarReminders(result.tenant.id, result.tenant.name);
        }

        // If tenant creation was successful and it's a new tenant for a property, show lease prompt
        if (!tenant?.id && formData.property_id && property) { // !tenant?.id checks if it's a new tenant creation
          setCreatedTenantData(result.tenant || submissionData); // Prefer result.tenant if available
          setSelectedPropertyData(property);
          setShowLeasePrompt(true);
        } else {
          // If it's an update, or a new tenant without property_id set, or no prompt needed, just complete.
          onCancel(); // Assuming onCancel handles navigation back or closing the form
        }
      } else if (result && !result.success) {
        console.error("Tenant submission failed:", result.error || "Unknown error");
        // Optionally show a user-facing error message here
      }
    } catch (error) {
      console.error("Error in tenant form submission:", error);
      // Optionally show a user-facing error message here
    }
  };

  // Dummy utility for URL generation - replace with actual routing solution if available
  const createPageUrl = (pageName) => {
    switch (pageName) {
      case 'LeaseManagement':
        return '/dashboard/lease-management'; // Adjust this path to your actual lease management page
      default:
        return '/';
    }
  };

  const handleAutoCreateLease = () => {
    if (!createdTenantData || !selectedPropertyData) {
      console.error('Missing tenant or property data for lease creation');
      return;
    }

    // Calculate monthly rent from annual rent if not set
    const monthlyRent = createdTenantData.individual_rent_amount || 
                       (selectedPropertyData.annual_rent ? selectedPropertyData.annual_rent / 12 : 0);

    const leaseData = {
      property_id: selectedPropertyData.id,
      tenant_name: createdTenantData.name, // Use name as per outline for auto-fill
      tenant_email: createdTenantData.email, // Use email as per outline for auto-fill
      rent_amount: monthlyRent,
      rent_frequency: 'monthly', // Default or derive from property
      currency: selectedPropertyData.currency || 'USD',
      lease_start_date: createdTenantData.lease_start || format(new Date(), 'yyyy-MM-dd'),
      lease_end_date: createdTenantData.lease_end || format(addMonths(new Date(), 12), 'yyyy-MM-dd'), // 1 year lease by default
      security_deposit: createdTenantData.security_deposit || 0
    };
    
    const queryParams = new URLSearchParams({ 
      auto_fill: 'true',
      data: JSON.stringify(leaseData)
    }).toString();
    
    window.location.href = `${createPageUrl('LeaseManagement')}?${queryParams}`;
  };

  const handleManualCreateLease = () => {
    if (!createdTenantData || !selectedPropertyData) {
      console.error('Missing tenant or property data for manual lease creation');
      return;
    }

    const queryParams = new URLSearchParams({ 
      tenant_name: createdTenantData.name || '',
      tenant_email: createdTenantData.email || '',
      property_id: selectedPropertyData.id || ''
    }).toString();
    
    window.location.href = `${createPageUrl('LeaseManagement')}?${queryParams}`;
  };

  const handleCreateLater = () => {
    // Just close everything and finish tenant creation process
    setShowLeasePrompt(false);
    setCreatedTenantData(null); // Clear state
    setSelectedPropertyData(null); // Clear state
    onCancel(); // Assuming onCancel navigates back or closes the modal/form
  };

  // Helper to get property occupancy badge
  const getPropertyBadge = (property) => {
    if (!safeExistingTenants || !Array.isArray(safeExistingTenants)) {
      return null;
    }
    
    const activeTenants = safeExistingTenants.filter(t =>
      t.property_id === property.id && t.status === 'active'
    ).length;
    
    if (activeTenants === 0) return null;
    
    const maxTenants = property.max_tenants || 1;
    const isAtCapacity = activeTenants >= maxTenants;
    return (
      <Badge
        variant={isAtCapacity ? "destructive" : "secondary"}
        className="ml-2 whitespace-nowrap"
      >
        {activeTenants}/{maxTenants} occupied
      </Badge>
    );
  };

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
                <UserPlus className="w-5 h-5" />
                {tenant ? 'Edit Tenant' : 'New Tenant'}
              </CardTitle>
              <Button variant="ghost" size="icon" onClick={onCancel}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="John Smith"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="john@example.com"
                  />
                </div>
              </div>
              
              {/* Property Selection with Occupancy Badges */}
              <div className="space-y-2">
                <Label htmlFor="property_id">Property *</Label>
                <Select value={formData.property_id} onValueChange={(value) => handleChange('property_id', value)} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a property" />
                  </SelectTrigger>
                  <SelectContent>
                    {properties.map((prop) => (
                      <SelectItem key={prop.id} value={prop.id}>
                        <div className="flex justify-between items-center w-full">
                          <span>{prop.name}</span>
                          {getPropertyBadge(prop)}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* HMO Options - Show when property has existing tenants for new tenant creation */}
              {showLeaseOptions && primaryTenantInfo && !tenant && (
                <Alert className="border-blue-200 bg-blue-50 text-blue-800">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-3">
                      <p>This property already has {safeExistingTenants.filter(t => t.property_id === formData.property_id && t.status === 'active').length} active tenant(s). How should this tenant's lease be managed?</p>
                      
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="shared_lease"
                          checked={formData.has_shared_lease}
                          onCheckedChange={handleSharedLeaseChange}
                        />
                        <Label htmlFor="shared_lease" className="text-sm font-medium">
                          Share lease terms with existing tenants (e.g., family member, roommate under same agreement)
                        </Label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="separate_lease"
                          checked={!formData.has_shared_lease}
                          onCheckedChange={(checked) => handleSharedLeaseChange(!checked)}
                        />
                        <Label htmlFor="separate_lease" className="text-sm font-medium">
                          Create separate lease agreement (HMO - individual room/rent)
                        </Label>
                      </div>
                      
                      {formData.has_shared_lease && (
                        <div className="mt-2 p-3 bg-white rounded border border-blue-100 text-sm">
                          <p className="font-semibold mb-1">Shared lease details:</p>
                          <p>• Lease Dates: {primaryTenantInfo.lease_start ? format(parseISO(primaryTenantInfo.lease_start), 'MMM d, yyyy') : 'N/A'} - {primaryTenantInfo.lease_end ? format(parseISO(primaryTenantInfo.lease_end), 'MMM d, yyyy') : 'N/A'}</p>
                          <p>• This tenant will be linked to the primary tenant's lease and will not generate separate financial transactions (rent, deposit, etc.) in the system.</p>
                          <p>• This is ideal for additional occupants under an existing lease.</p>
                        </div>
                      )}
                      {!formData.has_shared_lease && (
                        <div className="mt-2 p-3 bg-white rounded border border-blue-100 text-sm">
                          <p className="font-semibold mb-1">Separate lease details:</p>
                          <p>• This tenant will have their own lease dates, rent amount, and generate individual financial transactions.</p>
                          <p>• This is ideal for HMO properties where each tenant has their own room and pays individual rent.</p>
                        </div>
                      )}
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {/* Lease Information */}
              <div className="border-t border-slate-200 pt-6">
                <h3 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5" />
                  Lease & Rent Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="lease_start">Lease Start Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={`w-full justify-start text-left font-normal ${!formData.lease_start && "text-muted-foreground"}`}
                          disabled={formData.has_shared_lease}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.lease_start ? format(new Date(formData.lease_start + 'T00:00:00'), "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={formData.lease_start ? new Date(formData.lease_start + 'T00:00:00') : undefined}
                          onSelect={(date) => {
                            if (date) {
                              const year = date.getFullYear();
                              const month = String(date.getMonth() + 1).padStart(2, '0');
                              const day = String(date.getDate()).padStart(2, '0');
                              handleChange('lease_start', `${year}-${month}-${day}`);
                            }
                          }}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lease_end">Lease End Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={`w-full justify-start text-left font-normal ${!formData.lease_end && "text-muted-foreground"}`}
                          disabled={formData.has_shared_lease}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.lease_end ? format(new Date(formData.lease_end + 'T00:00:00'), "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={formData.lease_end ? new Date(formData.lease_end + 'T00:00:00') : undefined}
                          onSelect={(date) => {
                            if (date) {
                              const year = date.getFullYear();
                              const month = String(date.getMonth() + 1).padStart(2, '0');
                              const day = String(date.getDate()).padStart(2, '0');
                              handleChange('lease_end', `${year}-${month}-${day}`);
                            }
                          }}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                {/* Individual Rent Amount and Frequency (only for separate leases) */}
                {!formData.has_shared_lease && (
                  <>
                    <div className="grid md:grid-cols-2 gap-6 mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="individual_rent_amount">Individual Rent Amount</Label>
                        <Input
                          id="individual_rent_amount"
                          type="number"
                          step="0.01"
                          value={formData.individual_rent_amount}
                          onChange={(e) => handleChange('individual_rent_amount', e.target.value)}
                          placeholder="800.00"
                        />
                        <p className="text-xs text-slate-500">
                          Leave empty to use property's default rent if applicable.
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="security_deposit_currency">Currency</Label>
                        <Select value={formData.security_deposit_currency} onValueChange={(value) => handleChange('security_deposit_currency', value)}>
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

                    <div className="grid md:grid-cols-2 gap-6 mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="rent_frequency">Rent Frequency</Label>
                        <Select value={formData.rent_frequency} onValueChange={(value) => handleChange('rent_frequency', value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="monthly">Monthly</SelectItem>
                            <SelectItem value="weekly">Weekly</SelectItem>
                            <SelectItem value="bi-weekly">Bi-weekly</SelectItem>
                            <SelectItem value="quarterly">Quarterly</SelectItem>
                            <SelectItem value="annually">Annually</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="rent_due_day">Rent Due Day</Label>
                        <Input
                          id="rent_due_day"
                          type="number"
                          min="1"
                          max="31"
                          value={formData.rent_due_day}
                          onChange={(e) => handleChange('rent_due_day', e.target.value)}
                          placeholder="1"
                        />
                      </div>
                    </div>

                    <div className="space-y-2 mt-4">
                      <Label htmlFor="rent_payment_method">Rent Payment Method</Label>
                      <Select value={formData.rent_payment_method} onValueChange={(value) => handleChange('rent_payment_method', value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                          <SelectItem value="credit_card">Credit Card</SelectItem>
                          <SelectItem value="cash">Cash</SelectItem>
                          <SelectItem value="check">Check</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}
              </div>

              {/* Financial Information */}
              <div className="border-t border-slate-200 pt-6">
                <h3 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Financial Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="security_deposit">Security Deposit</Label>
                    <Input
                      id="security_deposit"
                      type="number"
                      step="0.01"
                      value={formData.security_deposit}
                      onChange={(e) => handleChange('security_deposit', e.target.value)}
                      placeholder="1500.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="monthly_income">Monthly Income</Label>
                    <Input
                      id="monthly_income"
                      type="number"
                      step="0.01"
                      value={formData.monthly_income}
                      onChange={(e) => handleChange('monthly_income', e.target.value)}
                      placeholder="5000.00"
                    />
                  </div>
                </div>
              </div>

              {/* Contact and General Information */}
              <div className="border-t border-slate-200 pt-6">
                <h3 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Contact & General
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="occupation">Occupation</Label>
                    <Input
                      id="occupation"
                      value={formData.occupation}
                      onChange={(e) => handleChange('occupation', e.target.value)}
                      placeholder="Software Engineer"
                    />
                  </div>
                </div>
                <div className="space-y-2 mt-4">
                  <Label htmlFor="emergency_contact">Emergency Contact</Label>
                  <Textarea
                    id="emergency_contact"
                    value={formData.emergency_contact}
                    onChange={(e) => handleChange('emergency_contact', e.target.value)}
                    placeholder="Name, Relationship, Phone Number..."
                    rows={2}
                  />
                </div>
              </div>

              {/* Messaging Permissions */}
              <div className="border-t border-slate-200 pt-6">
                <h3 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Messaging Permissions
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="can_message_owner"
                      checked={formData.messaging_permissions.can_message_owner}
                      onCheckedChange={(checked) => handleChange('messaging_permissions', { ...formData.messaging_permissions, can_message_owner: checked })}
                    />
                    <Label htmlFor="can_message_owner">Can message owner</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="can_message_manager"
                      checked={formData.messaging_permissions.can_message_manager}
                      onCheckedChange={(checked) => handleChange('messaging_permissions', { ...formData.messaging_permissions, can_message_manager: checked })}
                    />
                    <Label htmlFor="can_message_manager">Can message manager</Label>
                  </div>
                </div>
              </div>

              {/* Custom Fields Section */}
              <div className="space-y-4 border-t border-slate-200 pt-6">
                <div className="flex justify-between items-center">
                  <Label className="text-base font-semibold">Custom Fields</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addCustomField}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Field
                  </Button>
                </div>
                {customFields.map((field) => (
                  <div key={field.id} className="flex flex-wrap items-end gap-2">
                    <div className="flex-1 min-w-[120px]">
                      <Label htmlFor={`field-name-${field.id}`}>Field Name</Label>
                      <Input
                        id={`field-name-${field.id}`}
                        value={field.name}
                        onChange={(e) => updateCustomField(field.id, { name: e.target.value })}
                        placeholder="Field name"
                      />
                    </div>
                    <div className="flex-1 min-w-[100px]">
                      <Label htmlFor={`field-type-${field.id}`}>Type</Label>
                      <Select value={field.type} onValueChange={(value) => updateCustomField(field.id, { type: value })}>
                        <SelectTrigger id={`field-type-${field.id}`}>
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
                    <div className="flex-1 min-w-[150px]">
                      <Label htmlFor={`field-value-${field.id}`}>Value</Label>
                      {field.type === 'date' ? (
                        <Input
                          id={`field-value-${field.id}`}
                          type="date"
                          value={field.value}
                          onChange={(e) => updateCustomField(field.id, { value: e.target.value })}
                          placeholder="Field value"
                        />
                      ) : (
                        <Input
                          id={`field-value-${field.id}`}
                          type={field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : 'text'}
                          value={field.value}
                          onChange={(e) => updateCustomField(field.id, { value: e.target.value })}
                          placeholder="Field value"
                        />
                      )}
                    </div>
                    {field.type === 'date' && (
                      <Button
                        type="button"
                        variant={field.hasReminder ? "default" : "outline"}
                        size="icon"
                        onClick={() => handleReminderToggle(field)}
                        title={field.hasReminder ? "Reminder set for this date" : "Add reminder for this date"}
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

              {/* Attachments Section */}
              <div className="space-y-4 border-t border-slate-200 pt-6">
                <div className="flex justify-between items-center">
                  <Label>Attachments</Label>
                  <div className="relative">
                    <input 
                      type="file" 
                      multiple
                      onChange={(e) => handleFileUpload(Array.from(e.target.files))} 
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                      disabled={isUploading} 
                    />
                    <Button type="button" variant="outline" disabled={isUploading}>
                      <Upload className="w-4 h-4 mr-2" />
                      {isUploading ? 'Uploading...' : 'Upload Files'}
                    </Button>
                  </div>
                </div>
                
                {/* Drag and Drop Zone */}
                <div
                  className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                    isDragOver ? 'border-blue-400 bg-blue-50' : 'border-slate-300 bg-slate-50'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <Upload className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                  <p className="text-sm text-slate-600">
                    Drag and drop files here, or click the upload button above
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
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeFile(index)} className="h-6 w-6 text-red-500 hover:text-red-700">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  placeholder="Additional notes about this tenant..."
                  rows={3}
                />
              </div>
            </CardContent>

            <CardFooter className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
              <Button type="submit" className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600">
                {tenant ? 'Update Tenant' : 'Create Tenant'}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </motion.div>

      {/* Lease Creation Prompt */}
      {showLeasePrompt && createdTenantData && selectedPropertyData && (
        <LeaseCreationPrompt
          tenantName={createdTenantData.name}
          onCreateNow={handleAutoCreateLease}
          onCreateManually={handleManualCreateLease}
          onLater={handleCreateLater}
        />
      )}
    </>
  );
}
