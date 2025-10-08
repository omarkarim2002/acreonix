import React, { useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Building as BuildingIcon, X, Upload, Paperclip, Trash2, Plus, Image as ImageIcon, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/components/ui/use-toast";
import { UploadFile } from "@/api/integrations";

export default function BuildingForm({ building, onSubmit, onCancel }) {
    const { toast } = useToast();

    const getInitialState = useCallback(() => {
        const customFieldsArray = building?.custom_fields 
            ? Object.entries(building.custom_fields).map(([key, fieldData]) => ({
                id: Math.random().toString(36).substr(2, 9),
                name: key,
                value: fieldData.value,
                type: fieldData.type || 'text',
            }))
            : [{ id: Math.random().toString(36).substr(2, 9), name: '', value: '', type: 'text' }];

        return {
            name: building?.name || '',
            address: building?.address || '',
            image_url: building?.image_url || '',
            attachments: building?.attachments || [],
            custom_fields: customFieldsArray,
        };
    }, [building]);

    const [formData, setFormData] = useState(getInitialState());
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        setFormData(getInitialState());
    }, [getInitialState]);

    const handleFileChange = async (e, fileType) => {
        const file = e.target.files[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const { file_url } = await UploadFile({ file });
            if (fileType === 'image') {
                setFormData(prev => ({ ...prev, image_url: file_url }));
            } else {
                setFormData(prev => ({
                    ...prev,
                    attachments: [...prev.attachments, { name: file.name, url: file_url }]
                }));
            }
            toast({ title: "File uploaded successfully!" });
        } catch (error) {
            console.error("Error uploading file:", error);
            toast({ title: "Upload failed", description: "Please try again.", variant: "destructive" });
        }
        setIsUploading(false);
    };

    const handleRemoveAttachment = (index) => {
        setFormData(prev => ({
            ...prev,
            attachments: prev.attachments.filter((_, i) => i !== index)
        }));
    };
    
    const updateCustomField = (id, updates) => {
        setFormData(prev => ({
            ...prev,
            custom_fields: prev.custom_fields.map(field => 
                field.id === id ? { ...field, ...updates } : field
            )
        }));
    };

    const addCustomField = () => {
        setFormData(prev => ({
            ...prev,
            custom_fields: [...prev.custom_fields, { id: Math.random().toString(36).substr(2, 9), name: '', value: '', type: 'text' }]
        }));
    };

    const removeCustomField = (id) => {
        setFormData(prev => ({
            ...prev,
            custom_fields: prev.custom_fields.filter(field => field.id !== id)
        }));
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const customFieldsObject = formData.custom_fields.reduce((acc, field) => {
            if (field.name) {
                acc[field.name] = {
                    value: field.value,
                    type: field.type
                };
            }
            return acc;
        }, {});

        const { custom_fields, ...restOfData } = formData;
        const finalData = { ...restOfData, custom_fields: customFieldsObject };
        await onSubmit(finalData);
    };

    return (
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
                            <BuildingIcon className="w-5 h-5 text-slate-600" />
                            {building ? 'Edit Building' : 'New Building'}
                        </CardTitle>
                        <Button variant="ghost" size="icon" onClick={onCancel}>
                            <X className="w-4 h-4" />
                        </Button>
                    </div>
                </CardHeader>
                
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-6 pt-6 max-h-[70vh] overflow-y-auto">
                        <div>
                            <Label htmlFor="name">Building Name *</Label>
                            <Input id="name" name="name" value={formData.name} onChange={handleChange} placeholder="e.g., The Grand Plaza" required />
                        </div>
                        <div>
                            <Label htmlFor="address">Address</Label>
                            <Input id="address" name="address" value={formData.address} onChange={handleChange} placeholder="123 Example Street, City" />
                        </div>

                        {/* Image Upload */}
                        <div className="space-y-2">
                            <Label>Building Image</Label>
                            {formData.image_url ? (
                                <div className="relative group">
                                    <img src={formData.image_url} alt="Building" className="w-full h-48 object-cover rounded-lg border" />
                                    <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100" onClick={() => setFormData(p => ({...p, image_url: ''}))}>
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            ) : (
                                <div className="relative border-2 border-dashed rounded-lg p-6 text-center">
                                    <ImageIcon className="mx-auto h-10 w-10 text-slate-400" />
                                    <Label htmlFor="image-upload" className="mt-2 text-sm text-blue-600 font-semibold cursor-pointer">
                                        {isUploading ? 'Uploading...' : 'Upload an image'}
                                    </Label>
                                    <input id="image-upload" type="file" accept="image/*" className="sr-only" onChange={(e) => handleFileChange(e, 'image')} disabled={isUploading} />
                                </div>
                            )}
                        </div>

                        {/* Attachments */}
                        <div className="space-y-2">
                            <Label>Attachments</Label>
                            <div className="relative border-2 border-dashed rounded-lg p-6 text-center">
                                <Paperclip className="mx-auto h-10 w-10 text-slate-400" />
                                <Label htmlFor="attachment-upload" className="mt-2 text-sm text-blue-600 font-semibold cursor-pointer">
                                     {isUploading ? 'Uploading...' : 'Upload documents'}
                                </Label>
                                <input id="attachment-upload" type="file" multiple className="sr-only" onChange={(e) => handleFileChange(e, 'attachment')} disabled={isUploading} />
                            </div>
                            <div className="space-y-2 mt-2">
                                {formData.attachments.map((file, index) => (
                                    <div key={index} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg text-sm">
                                        <a href={file.url} target="_blank" rel="noopener noreferrer" className="truncate hover:underline">{file.name}</a>
                                        <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveAttachment(index)} className="h-6 w-6 text-red-500"><Trash2 className="w-3 h-3" /></Button>
                                    </div>
                                ))}
                            </div>
                        </div>
                        
                        {/* Custom Fields */}
                        <div className="space-y-4 pt-4 border-t">
                            <div className="flex justify-between items-center">
                               <Label className="text-base font-semibold">Custom Fields</Label>
                               <Button type="button" variant="outline" size="sm" onClick={addCustomField}><Plus className="w-4 h-4 mr-2" />Add Field</Button>
                            </div>
                            {formData.custom_fields.map((field) => (
                                <div key={field.id} className="grid grid-cols-1 md:grid-cols-8 gap-2 items-end">
                                    <div className="md:col-span-3 space-y-1">
                                       <Label className="text-xs">Field Name</Label>
                                       <Input value={field.name} onChange={(e) => updateCustomField(field.id, { name: e.target.value })} placeholder="e.g., Year Built" />
                                    </div>
                                     <div className="md:col-span-2 space-y-1">
                                        <Label className="text-xs">Type</Label>
                                        <Select value={field.type} onValueChange={(value) => updateCustomField(field.id, { type: value, value: '' })}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="text">Text</SelectItem>
                                                <SelectItem value="number">Number</SelectItem>
                                                <SelectItem value="date">Date</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="md:col-span-3 space-y-1">
                                        <Label className="text-xs">Value</Label>
                                        <Input type={field.type} value={field.value} onChange={(e) => updateCustomField(field.id, { value: e.target.value })} placeholder="Field value" />
                                    </div>
                                    <Button type="button" variant="ghost" size="icon" onClick={() => removeCustomField(field.id)} className="text-red-500 hover:text-red-700">
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-end gap-3 pt-6 border-t">
                        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                        <Button type="submit">{building ? 'Update Building' : 'Create Building'}</Button>
                    </CardFooter>
                </form>
            </Card>
        </motion.div>
    );
}