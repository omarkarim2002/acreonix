
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, X, Upload, Trash2, File, Plus, Bell } from "lucide-react";
import { motion } from "framer-motion";
import { User as UserEntity } from "@/api/entities";
import { ImportantDate } from "@/api/entities";
import { UploadFile } from "@/api/integrations";

export default function PropertyManagerForm({ manager, companies = [], onSubmit, onCancel }) { // Changed onClose to onCancel
  const [formData, setFormData] = useState(manager || {
    name: '',
    email: '',
    phone: '',
    company_id: '', // Changed from 'company' to 'company_id'
    position: '',    // Added new field 'position'
    license_number: '',
    notes: '',
    attachments: [],
    custom_fields: {}
  });

  const [currentUser, setCurrentUser] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [customFields, setCustomFields] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);

  useEffect(() => {
    loadUser();
    if (manager && manager.custom_fields) {
      const fields = Object.entries(manager.custom_fields).map(([key, value]) => ({
        id: Math.random().toString(36).substr(2, 9),
        name: key,
        value: value.value || value,
        type: value.type || 'text',
        hasReminder: value.hasReminder || false
      }));
      setCustomFields(fields);
    }
  }, [manager]);
  
  const loadUser = async () => {
    try {
      const user = await UserEntity.me();
      setCurrentUser(user);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Convert custom fields back to object format
    const customFieldsObject = {};
    customFields.forEach(field => {
      customFieldsObject[field.name] = {
        value: field.value,
        type: field.type,
        hasReminder: field.hasReminder
      };
    });

    const finalData = {
      ...formData,
      custom_fields: customFieldsObject,
      created_by_user: currentUser?.email
    };
    onSubmit(finalData);
  };

  // Removed handleCancel function as onCancel prop can be called directly

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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

  const removeAttachment = (index) => {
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
    setCustomFields(prev => prev.map(field => 
      field.id === id ? { ...field, ...updates } : field
    ));
  };

  const removeCustomField = (id) => {
    setCustomFields(prev => prev.filter(field => field.id !== id));
  };

  const handleReminderToggle = async (field) => {
    if (!field.hasReminder && field.type === 'date' && field.value) {
      // Create reminder
      try {
        const reminderDate = new Date(field.value);
        reminderDate.setDate(reminderDate.getDate() - 30); // 30 days before

        const startDateTime = new Date(reminderDate);
        startDateTime.setHours(9, 0, 0, 0); // 9:00 AM
        
        const endDateTime = new Date(reminderDate);
        endDateTime.setHours(10, 0, 0, 0); // 10:00 AM

        await ImportantDate.create({
          title: `${field.name} expires for ${formData.name}`,
          date: reminderDate.toISOString().split('T')[0],
          start_time: "09:00",
          end_time: "10:00",
          start_DateTime: startDateTime.toISOString(),
          end_DateTime: endDateTime.toISOString(),
          type: 'custom',
          description: `Reminder: ${field.name} expires on ${field.value} for property manager ${formData.name}`,
          related_entity_id: `manager_${manager?.id || 'new'}_${field.name}`,
          related_entity_type: 'property_manager',
          is_completed: false,
          created_by_user: currentUser?.email
        });
        
        updateCustomField(field.id, { hasReminder: true });
        alert('Reminder created successfully and synced to calendar!');
      } catch (error) {
        console.error("Error creating reminder:", error);
        alert('Failed to create reminder');
      }
    } else {
      updateCustomField(field.id, { hasReminder: !field.hasReminder });
    }
  };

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
              <User className="w-5 h-5 text-slate-600" />
              {manager ? 'Edit Property Manager' : 'New Property Manager'}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel} type="button"> {/* Changed onClick to onCancel */}
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {/* Basic Information */}
            <div className="grid md:grid-cols-2 gap-6">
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
                <Label htmlFor="company_id">Management Company</Label>
                <Select 
                  value={formData.company_id === null || formData.company_id === '' ? 'independent' : formData.company_id} 
                  onValueChange={(value) => handleChange('company_id', value === 'independent' ? '' : value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select company (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="independent">Independent Manager</SelectItem>
                    {companies.map((company) => (
                      <SelectItem key={company.id} value={company.id}>
                        {company.company_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="position">Position/Title</Label>
                <Input
                  id="position"
                  value={formData.position}
                  onChange={(e) => handleChange('position', e.target.value)}
                  placeholder="Senior Property Manager"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="license_number">License Number</Label>
                <Input
                  id="license_number"
                  value={formData.license_number}
                  onChange={(e) => handleChange('license_number', e.target.value)}
                  placeholder="LIC123456789"
                />
              </div>
            </div>

            {/* Custom Fields Section */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-base font-semibold">Custom Fields</Label>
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

            {/* Attachments Section */}
            <div className="space-y-4">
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
                    {isUploading ? 'Uploading...' : 'Upload File'}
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
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeAttachment(index)} className="h-6 w-6 text-red-500 hover:text-red-700">
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                placeholder="Additional notes about this property manager..."
                rows={3}
              />
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-3 pt-6">
            <Button type="button" variant="outline" onClick={onCancel}> {/* Changed onClick to onCancel */}
              Cancel
            </Button>
            <Button type="submit" className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600">
              {manager ? 'Update Manager' : 'Create Manager'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </motion.div>
  );
}
