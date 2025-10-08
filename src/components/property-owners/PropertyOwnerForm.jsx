
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { countries } from '@/components/utils/countries';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Plus, Upload, Loader2, Trash2 } from 'lucide-react';
import { UploadFile } from '@/api/integrations';
import { useToast } from '@/components/ui/use-toast';

export default function PropertyOwnerForm({ owner, onSubmit, onCancel }) {
    const [formData, setFormData] = useState(owner || {
        name: '',
        email: '',
        phone: '',
        address: '',
        country: '',
        tax_id: '',
        notes: '',
        attachments: [],
        custom_fields: {}
    });
    const [customFields, setCustomFields] = useState([]);
    const [isUploading, setIsUploading] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        if (owner) {
            setFormData({
                name: owner.name || '',
                email: owner.email || '',
                phone: owner.phone || '',
                address: owner.address || '',
                country: owner.country || '',
                tax_id: owner.tax_id || '',
                notes: owner.notes || '',
                attachments: owner.attachments || [],
                custom_fields: owner.custom_fields || {}
            });

            if (owner.custom_fields) {
                setCustomFields(
                    Object.entries(owner.custom_fields).map(([key, value]) => ({
                        id: Math.random().toString(36).substr(2, 9), // Use random for id to avoid issues with new vs existing
                        name: key,
                        value: typeof value === 'object' ? value.value : value,
                        type: typeof value === 'object' ? value.type || 'text' : 'text',
                    }))
                );
            } else {
                setCustomFields([]);
            }
        } else {
            setFormData({
                name: '',
                email: '',
                phone: '',
                address: '',
                country: '',
                tax_id: '',
                notes: '',
                attachments: [],
                custom_fields: {}
            });
            setCustomFields([]);
        }
    }, [owner]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const addCustomField = () => {
        setCustomFields([...customFields, { id: Date.now(), name: '', value: '', type: 'text' }]);
    };

    const updateCustomField = (id, fieldName, value) => {
        setCustomFields(customFields.map(cf => (cf.id === id ? { ...cf, [fieldName]: value } : cf)));
    };

    const removeCustomField = (id) => {
        setCustomFields(customFields.filter(cf => cf.id !== id));
    };

    const handleAttachmentUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const { file_url } = await UploadFile({ file });
            const newAttachment = { name: file.name, url: file_url, type: file.type };
            setFormData(prev => ({ ...prev, attachments: [...(prev.attachments || []), newAttachment] }));
            toast({ title: 'Attachment uploaded' });
        } catch (error) {
            console.error('Error uploading attachment:', error);
            toast({ title: 'Upload failed', description: 'Could not upload attachment.', variant: 'destructive' });
        } finally {
            setIsUploading(false);
            e.target.value = null; // Clear the input so same file can be uploaded again
        }
    };

    const removeAttachment = (index) => {
        setFormData(prev => ({ ...prev, attachments: prev.attachments.filter((_, i) => i !== index) }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const customFieldsObject = customFields.reduce((acc, field) => {
            if (field.name.trim()) {
                acc[field.name.trim()] = { value: field.value, type: field.type };
            }
            return acc;
        }, {});
        onSubmit({ ...formData, custom_fields: customFieldsObject });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-2xl shadow-lg border">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">
                {owner ? 'Edit Property Owner' : 'New Property Owner'}
            </h2>

            {/* Basic Information */}
            <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="John Doe"
                        required
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                        id="email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="john.doe@example.com"
                    />
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+1 (555) 123-4567"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="123 Owner Street, City, Country"
                    />
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <div>
                    <Label htmlFor="country">Country</Label>
                    <Select value={formData.country || ''} onValueChange={(value) => handleSelectChange('country', value)}>
                        <SelectTrigger id="country">
                            <SelectValue placeholder="Select country..." />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={null}>None</SelectItem>
                            {countries.map(c => <SelectItem key={c.code} value={c.name}>{c.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                <div>
                    <Label htmlFor="tax_id">Tax ID</Label>
                    <Input id="tax_id" name="tax_id" value={formData.tax_id} onChange={handleChange} placeholder="e.g., SSN, TIN" />
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" name="notes" value={formData.notes} onChange={handleChange} placeholder="Any additional notes about the owner..." />
            </div>

            {/* Custom Fields Section */}
            <div className="space-y-4 pt-4 border-t border-slate-200">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-slate-700">Custom Fields</h3>
                    <Button type="button" variant="outline" size="sm" onClick={addCustomField}>
                        <Plus className="w-4 h-4 mr-2" /> Add Field
                    </Button>
                </div>
                {customFields.map(field => (
                    <div key={field.id} className="flex flex-wrap md:flex-nowrap items-end gap-2">
                        <div className="flex-1 min-w-[150px]">
                            <Label className="sr-only">Field Name</Label>
                            <Input
                                placeholder="Field Name"
                                value={field.name}
                                onChange={(e) => updateCustomField(field.id, 'name', e.target.value)}
                            />
                        </div>
                        <div className="w-full md:w-auto">
                            <Label className="sr-only">Field Type</Label>
                            <Select value={field.type} onValueChange={(value) => updateCustomField(field.id, 'type', value)}>
                                <SelectTrigger className="w-full md:w-28"><SelectValue /></SelectTrigger>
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
                            <Label className="sr-only">Field Value</Label>
                            <Input
                                placeholder="Value"
                                type={field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : (field.type === 'phone' ? 'tel' : 'text')}
                                value={field.value}
                                onChange={(e) => updateCustomField(field.id, 'value', e.target.value)}
                            />
                        </div>
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeCustomField(field.id)} className="shrink-0">
                            <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                    </div>
                ))}
            </div>

            {/* Attachments Section */}
            <div className="space-y-4 pt-4 border-t border-slate-200">
                <h3 className="text-lg font-semibold text-slate-700">Attachments</h3>
                <div className="flex items-center gap-4">
                    <Label htmlFor="attachment-upload" className="flex-1">
                        <div className="flex items-center justify-center w-full px-4 py-2 border-2 border-dashed rounded-lg cursor-pointer hover:bg-slate-50 text-slate-600">
                            {isUploading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    <span>Uploading...</span>
                                </>
                            ) : (
                                <>
                                    <Upload className="w-4 h-4 mr-2" />
                                    <span>Click to upload files</span>
                                </>
                            )}
                        </div>
                    </Label>
                    <Input id="attachment-upload" type="file" className="hidden" onChange={handleAttachmentUpload} disabled={isUploading} />
                </div>
                <div className="space-y-2">
                    {(formData.attachments || []).map((att, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-slate-50 rounded-md">
                            <a href={att.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline truncate text-sm" title={att.name}>{att.name}</a>
                            <Button type="button" variant="ghost" size="sm" onClick={() => removeAttachment(index)} className="h-7 w-7 p-0">
                                <X className="w-4 h-4" />
                            </Button>
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex justify-end gap-4 pt-6 border-t border-slate-200">
                <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                <Button type="submit">{owner ? 'Update Owner' : 'Create Owner'}</Button>
            </div>
        </form>
    );
}
