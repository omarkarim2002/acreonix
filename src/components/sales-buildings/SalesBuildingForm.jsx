import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Building, X, Upload, Trash2, File, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { SalesBuilding } from '@/api/entities';
import { UploadFile } from "@/api/integrations";
import { useToast } from "@/components/ui/use-toast";

export default function SalesBuildingForm({ building, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    name: building?.name || '',
    address: building?.address || '',
    image_url: building?.image_url || '',
    attachments: building?.attachments || [],
    custom_fields: building?.custom_fields || {},
  });
  const [customFields, setCustomFields] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (building) {
      setFormData({
        name: building.name || '',
        address: building.address || '',
        image_url: building.image_url || '',
        attachments: building.attachments || [],
        custom_fields: building.custom_fields || {},
      });
      if (building.custom_fields) {
        setCustomFields(Object.entries(building.custom_fields).map(([key, value]) => ({
          id: Math.random().toString(36).substr(2, 9),
          name: key,
          value: value
        })));
      }
    }
  }, [building]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const { file_url } = await UploadFile({ file });
      handleChange('image_url', file_url);
      toast({ title: "Image uploaded successfully!" });
    } catch (error) {
      console.error("Error uploading image:", error);
      toast({ title: "Error", description: "Failed to upload image.", variant: "destructive" });
    }
    setIsUploading(false);
  };

  const handleAttachmentUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setIsUploading(true);
    try {
      const uploadedAttachments = await Promise.all(files.map(async (file) => {
        const { file_url } = await UploadFile({ file });
        return { name: file.name, url: file_url };
      }));
      setFormData(prev => ({ ...prev, attachments: [...prev.attachments, ...uploadedAttachments] }));
      toast({ title: "Attachments uploaded!" });
    } catch (error) {
      console.error("Error uploading attachments:", error);
      toast({ title: "Error", description: "Failed to upload attachments.", variant: "destructive" });
    }
    setIsUploading(false);
  };

  const removeAttachment = (index) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  };

  const addCustomField = () => {
    setCustomFields(prev => [...prev, { id: Math.random().toString(36).substr(2, 9), name: '', value: '' }]);
  };

  const updateCustomField = (id, field, value) => {
    setCustomFields(prev => prev.map(cf => (cf.id === id ? { ...cf, [field]: value } : cf)));
  };

  const removeCustomField = (id) => {
    setCustomFields(prev => prev.filter(cf => cf.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const customFieldsObject = customFields.reduce((acc, field) => {
      if (field.name) acc[field.name] = field.value;
      return acc;
    }, {});

    const submissionData = { ...formData, custom_fields: customFieldsObject };
    onSubmit(submissionData);
  };

  return (
    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
      <Card className="max-w-2xl mx-auto bg-white/90 backdrop-blur-sm">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Building className="w-5 h-5 text-slate-600" />
              {building ? 'Edit Sales Building' : 'Add New Sales Building'}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Building Name *</Label>
              <Input id="name" value={formData.name} onChange={(e) => handleChange('name', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Textarea id="address" value={formData.address} onChange={(e) => handleChange('address', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Building Image</Label>
              <Input type="file" accept="image/*" onChange={handleImageUpload} disabled={isUploading} />
              {formData.image_url && <img src={formData.image_url} alt="Building" className="mt-2 w-full h-48 object-cover rounded-lg" />}
            </div>
            <div className="space-y-4">
              <Label>Attachments</Label>
              <Input type="file" multiple onChange={handleAttachmentUpload} disabled={isUploading} />
              <div className="space-y-2">
                {formData.attachments.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                    <a href={file.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-600 hover:underline">
                      <File className="w-4 h-4" />
                      <span className="truncate">{file.name}</span>
                    </a>
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeAttachment(index)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label>Custom Fields</Label>
                <Button type="button" variant="outline" size="sm" onClick={addCustomField}><Plus className="w-4 h-4 mr-2" />Add Field</Button>
              </div>
              {customFields.map(field => (
                <div key={field.id} className="flex gap-2 items-center">
                  <Input placeholder="Field Name" value={field.name} onChange={e => updateCustomField(field.id, 'name', e.target.value)} />
                  <Input placeholder="Field Value" value={field.value} onChange={e => updateCustomField(field.id, 'value', e.target.value)} />
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeCustomField(field.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                </div>
              ))}
            </div>
          </CardContent>
          <CardFooter className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit">{building ? 'Update Building' : 'Create Building'}</Button>
          </CardFooter>
        </form>
      </Card>
    </motion.div>
  );
}