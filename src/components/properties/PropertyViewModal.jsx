import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Building2, 
  MapPin, 
  DollarSign, 
  User, 
  Users,
  FileText,
  Edit,
  Save,
  X,
  Upload,
  Trash2,
  Plus
} from "lucide-react";
import { Property } from "@/api/entities";
import { PropertyOwner } from "@/api/entities";
import { Building } from "@/api/entities";
import { useToast } from "@/components/ui/use-toast";
import { UploadFile } from "@/api/integrations";
import { countries } from '../utils/countries';

export default function PropertyViewModal({ property, onClose, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [propertyOwners, setPropertyOwners] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [customFields, setCustomFields] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    if (property) {
      // Initialize form data with proper monthly rent calculation
      const monthlyRent = property.annual_rent ? property.annual_rent / 12 : 0;
      setFormData({
        ...property,
        monthly_rent: monthlyRent
      });
      
      // Convert custom_fields object to array for editing
      if (property.custom_fields) {
        const fields = Object.entries(property.custom_fields).map(([key, value]) => ({
          id: Math.random().toString(36).substr(2, 9),
          name: key,
          value: typeof value === 'object' ? value.value : value,
          type: typeof value === 'object' ? value.type || 'text' : 'text'
        }));
        setCustomFields(fields);
      } else {
        setCustomFields([]);
      }
    }
  }, [property]);

  useEffect(() => {
    if (isEditing) {
      loadEditingData();
    }
  }, [isEditing]);

  const loadEditingData = async () => {
    try {
      const [ownersData, buildingsData] = await Promise.all([
        PropertyOwner.list(),
        Building.list()
      ]);
      setPropertyOwners(ownersData || []);
      setBuildings(buildingsData || []);
    } catch (error) {
      console.error("Error loading editing data:", error);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (files) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      for (const file of files) {
        const { file_url } = await UploadFile({ file });
        const newImage = {
          name: file.name,
          url: file_url,
          description: ''
        };
        setFormData(prev => ({
          ...prev,
          images: [...(prev.images || []), newImage]
        }));
      }
    } catch (error) {
      console.error("Error uploading images:", error);
      toast({ title: "Error", description: "Failed to upload images.", variant: "destructive" });
    }
    setIsUploading(false);
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleAttachmentUpload = async (files) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      for (const file of files) {
        const { file_url } = await UploadFile({ file });
        const newAttachment = {
          name: file.name,
          url: file_url,
          type: file.type
        };
        setFormData(prev => ({
          ...prev,
          attachments: [...(prev.attachments || []), newAttachment]
        }));
      }
    } catch (error) {
      console.error("Error uploading attachments:", error);
      toast({ title: "Error", description: "Failed to upload attachments.", variant: "destructive" });
    }
    setIsUploading(false);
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
      type: 'text'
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

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Convert custom fields array back to object
      const customFieldsObject = customFields.reduce((acc, field) => {
        if (field.name) {
          acc[field.name] = {
            value: field.value,
            type: field.type
          };
        }
        return acc;
      }, {});

      // Convert monthly rent back to annual rent for saving
      const monthlyRent = parseFloat(formData.monthly_rent) || 0;
      const annualRent = monthlyRent * 12;

      const updatedData = {
        ...formData,
        annual_rent: annualRent, // Save as annual rent
        service_charge_amount: parseFloat(formData.service_charge_amount) || 0,
        ground_rent_amount: parseFloat(formData.ground_rent_amount) || 0,
        max_tenants: parseInt(formData.max_tenants) || 1,
        bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : null,
        bathrooms: formData.bathrooms ? parseFloat(formData.bathrooms) : null,
        square_footage: formData.square_footage ? parseFloat(formData.square_footage) : null,
        custom_fields: customFieldsObject,
        // Ensure these fields are properly handled
        owner_id: formData.owner_id === "" ? null : formData.owner_id,
        building_id: formData.building_id === "" ? null : formData.building_id,
        // Remove monthly_rent from the data sent to the server since it's calculated
        monthly_rent: undefined
      };

      await Property.update(property.id, updatedData);
      
      toast({ title: "Success", description: "Property updated successfully." });
      setIsEditing(false);
      
      // Refresh the modal data with updated property info
      if (onUpdate) {
        onUpdate();
      }
    } catch (error) {
      console.error("Error updating property:", error);
      toast({ title: "Error", description: "Failed to update property.", variant: "destructive" });
    }
    setIsLoading(false);
  };

  const handleCancel = () => {
    // Reset to original property data
    const monthlyRent = property.annual_rent ? property.annual_rent / 12 : 0;
    setFormData({
      ...property,
      monthly_rent: monthlyRent
    });
    setIsEditing(false);
    
    // Reset custom fields
    if (property.custom_fields) {
      const fields = Object.entries(property.custom_fields).map(([key, value]) => ({
        id: Math.random().toString(36).substr(2, 9),
        name: key,
        value: typeof value === 'object' ? value.value : value,
        type: typeof value === 'object' ? value.type || 'text' : 'text'
      }));
      setCustomFields(fields);
    } else {
      setCustomFields([]);
    }
  };

  if (!property) return null;

  const getOwnerName = () => {
    const owner = propertyOwners.find(o => o.id === formData.owner_id);
    return owner?.name || 'No owner assigned';
  };

  const getBuildingName = () => {
    const building = buildings.find(b => b.id === formData.building_id);
    return building?.name || 'No building assigned';
  };

  // Calculate display values
  const displayMonthlyRent = isEditing ? formData.monthly_rent : (property.annual_rent ? property.annual_rent / 12 : 0);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <DialogTitle className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                <Building2 className="w-6 h-6 text-slate-600" />
                {isEditing ? (
                  <Input
                    value={formData.name || ''}
                    onChange={(e) => handleChange('name', e.target.value)}
                    className="text-2xl font-bold border-0 p-0 h-auto focus-visible:ring-0"
                    placeholder="Property name"
                  />
                ) : (
                  property.name
                )}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-2 text-base mt-2">
                <MapPin className="w-4 h-4" />
                {isEditing ? (
                  <Input
                    value={formData.address || ''}
                    onChange={(e) => handleChange('address', e.target.value)}
                    className="border-0 p-0 h-auto focus-visible:ring-0"
                    placeholder="Property address"
                  />
                ) : (
                  property.address
                )}
              </DialogDescription>
            </div>
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button onClick={handleSave} disabled={isLoading}>
                    <Save className="w-4 h-4 mr-2" />
                    {isLoading ? 'Saving...' : 'Save'}
                  </Button>
                  <Button variant="outline" onClick={handleCancel}>
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </>
              ) : (
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Property Images */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Property Images
                  {isEditing && (
                    <div>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={(e) => handleImageUpload(Array.from(e.target.files))}
                        className="hidden"
                        id="image-upload"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => document.getElementById('image-upload').click()}
                        disabled={isUploading}
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        {isUploading ? 'Uploading...' : 'Add Images'}
                      </Button>
                    </div>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {formData.images && formData.images.length > 0 ? (
                  <div className="grid grid-cols-2 gap-4">
                    {formData.images.map((image, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={image.url}
                          alt={image.description || `Property image ${index + 1}`}
                          className="w-full h-48 object-cover rounded-lg"
                        />
                        {isEditing && (
                          <Button
                            variant="destructive"
                            size="icon"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => removeImage(index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    <Building2 className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                    <p>No images available for this property.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Property Details */}
          <div className="space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Property Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Status</Label>
                  {isEditing ? (
                    <Select
                      value={formData.status}
                      onValueChange={(value) => handleChange('status', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="occupied">Occupied</SelectItem>
                        <SelectItem value="vacant">Vacant</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Badge className={`${
                      property.status === 'occupied' ? 'bg-green-100 text-green-800' :
                      property.status === 'vacant' ? 'bg-amber-100 text-amber-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {property.status}
                    </Badge>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Property Type</Label>
                  {isEditing ? (
                    <Select
                      value={formData.property_type}
                      onValueChange={(value) => handleChange('property_type', value)}
                    >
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
                  ) : (
                    <Badge variant="outline" className="capitalize">
                      {property.property_type}
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Bedrooms</Label>
                    {isEditing ? (
                      <Input
                        type="number"
                        value={formData.bedrooms || ''}
                        onChange={(e) => handleChange('bedrooms', e.target.value)}
                        placeholder="0"
                      />
                    ) : (
                      <p className="font-medium">{property.bedrooms || 'N/A'}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>Bathrooms</Label>
                    {isEditing ? (
                      <Input
                        type="number"
                        step="0.5"
                        value={formData.bathrooms || ''}
                        onChange={(e) => handleChange('bathrooms', e.target.value)}
                        placeholder="0"
                      />
                    ) : (
                      <p className="font-medium">{property.bathrooms || 'N/A'}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Square Footage</Label>
                  {isEditing ? (
                    <Input
                      type="number"
                      value={formData.square_footage || ''}
                      onChange={(e) => handleChange('square_footage', e.target.value)}
                      placeholder="0"
                    />
                  ) : (
                    <p className="font-medium">{property.square_footage?.toLocaleString() || 'N/A'} sq ft</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>City</Label>
                  {isEditing ? (
                    <Input
                      value={formData.city || ''}
                      onChange={(e) => handleChange('city', e.target.value)}
                      placeholder="City"
                    />
                  ) : (
                    <p className="font-medium">{property.city || 'N/A'}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Country</Label>
                  {isEditing ? (
                    <Select
                      value={formData.country || ''}
                      onValueChange={(value) => handleChange('country', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={null}>None</SelectItem>
                        {countries.map(country => (
                          <SelectItem key={country.code} value={country.name}>
                            {country.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <p className="font-medium">{property.country || 'N/A'}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Financial Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  Financial Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Monthly Rent</Label>
                  {isEditing ? (
                    <div className="flex gap-2">
                      <Select
                        value={formData.currency}
                        onValueChange={(value) => handleChange('currency', value)}
                      >
                        <SelectTrigger className="w-24">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="USD">USD</SelectItem>
                          <SelectItem value="GBP">GBP</SelectItem>
                          <SelectItem value="EUR">EUR</SelectItem>
                          <SelectItem value="AED">AED</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        type="number"
                        step="0.01"
                        value={formData.monthly_rent || ''}
                        onChange={(e) => handleChange('monthly_rent', e.target.value)}
                        placeholder="0"
                      />
                    </div>
                  ) : (
                    <p className="font-medium text-green-600">
                      {property.currency} {displayMonthlyRent?.toLocaleString() || 'N/A'}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Max Tenants</Label>
                    {isEditing ? (
                      <Input
                        type="number"
                        value={formData.max_tenants || ''}
                        onChange={(e) => handleChange('max_tenants', e.target.value)}
                        placeholder="1"
                      />
                    ) : (
                      <p className="font-medium">{property.max_tenants || 1}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>Current Tenants</Label>
                    <p className="font-medium">{property.current_tenant_count || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Management Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-slate-600" />
                  Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Property Owner</Label>
                  {isEditing ? (
                    <Select
                      value={formData.owner_id || ''}
                      onValueChange={(value) => handleChange('owner_id', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select owner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={null}>No owner</SelectItem>
                        {propertyOwners.map(owner => (
                          <SelectItem key={owner.id} value={owner.id}>
                            {owner.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <p className="font-medium">{getOwnerName()}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Building</Label>
                  {isEditing ? (
                    <Select
                      value={formData.building_id || ''}
                      onValueChange={(value) => handleChange('building_id', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select building" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={null}>No building</SelectItem>
                        {buildings.map(building => (
                          <SelectItem key={building.id} value={building.id}>
                            {building.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <p className="font-medium">{getBuildingName()}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Ownership Type</Label>
                  <Badge variant="outline" className="capitalize">
                    {property.ownership_type || 'owned'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Description */}
        <Card>
          <CardHeader>
            <CardTitle>Description</CardTitle>
          </CardHeader>
          <CardContent>
            {isEditing ? (
              <Textarea
                value={formData.description || ''}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Property description..."
                rows={4}
              />
            ) : (
              <p className="text-slate-700 whitespace-pre-wrap">
                {property.description || 'No description available.'}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Custom Fields */}
        {(isEditing || (property.custom_fields && Object.keys(property.custom_fields).length > 0)) && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Custom Fields</CardTitle>
                {isEditing && (
                  <Button variant="outline" size="sm" onClick={addCustomField}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Field
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <div className="space-y-4">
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
                      <div className="w-32">
                        <Label>Type</Label>
                        <Select value={field.type} onValueChange={(value) => updateCustomField(field.id, { type: value })}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="text">Text</SelectItem>
                            <SelectItem value="number">Number</SelectItem>
                            <SelectItem value="date">Date</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex-1">
                        <Label>Value</Label>
                        <Input
                          type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                          value={field.value}
                          onChange={(e) => updateCustomField(field.id, { value: e.target.value })}
                          placeholder="Field value"
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeCustomField(field.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(property.custom_fields || {}).map(([key, value]) => (
                    <div key={key}>
                      <Label className="text-slate-500">{key}</Label>
                      <p className="font-medium">
                        {typeof value === 'object' ? value.value : value}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Attachments */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-slate-600" />
                Documents & Attachments
              </CardTitle>
              {isEditing && (
                <div>
                  <input
                    type="file"
                    multiple
                    onChange={(e) => handleAttachmentUpload(Array.from(e.target.files))}
                    className="hidden"
                    id="attachment-upload"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById('attachment-upload').click()}
                    disabled={isUploading}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {isUploading ? 'Uploading...' : 'Add Files'}
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {formData.attachments && formData.attachments.length > 0 ? (
              <div className="grid gap-2">
                {formData.attachments.map((attachment, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                    <a
                      href={attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-blue-600 hover:underline"
                    >
                      <FileText className="w-4 h-4" />
                      {attachment.name}
                    </a>
                    {isEditing && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeAttachment(index)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <FileText className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p>No documents attached to this property.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}