import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building, X, Plus, Loader2, Upload } from "lucide-react";
import { motion } from "framer-motion";
import { UploadFile, InvokeLLM } from "@/api/integrations";
import { countries } from '../utils/countries';
import { MultiSelect } from '@/components/ui/MultiSelect';
import { SalesManager } from '@/api/entities';
import { SalePropertyOwner } from '@/api/entities';
import { SalesBuilding } from '@/api/entities';

const SQ_FEET_IN_METER = 10.7639;

// Address field configurations by country
const addressConfigs = {
  'United States': {
    fields: ['state', 'zipCode'],
    labels: { state: 'State', zipCode: 'ZIP Code' }
  },
  'United Kingdom': {
    fields: ['county', 'postcode'],
    labels: { county: 'County', postcode: 'Postcode' }
  },
  'Canada': {
    fields: ['province', 'postalCode'],
    labels: { province: 'Province', postalCode: 'Postal Code' }
  },
  'Australia': {
    fields: ['state', 'postcode'],
    labels: { state: 'State', postcode: 'Postcode' }
  },
  'Germany': {
    fields: ['state', 'postalCode'],
    labels: { state: 'State/Land', postalCode: 'Postal Code' }
  },
  'France': {
    fields: ['department', 'postalCode'],
    labels: { department: 'Department', postalCode: 'Code Postal' }
  },
  'United Arab Emirates': {
    fields: ['emirate', 'area'],
    labels: { emirate: 'Emirate', area: 'Area/District' }
  },
  'default': {
    fields: ['region', 'postalCode'],
    labels: { region: 'State/Province', postalCode: 'Postal/ZIP Code' }
  }
};

export default function PropertySaleForm({ property, onSubmit, onCancel, assignments, owners }) {
  const [formData, setFormData] = useState(property || {
    name: '',
    address: '',
    city: '',
    country: '',
    region: '',
    postalCode: '',
    listing_price: '',
    currency: 'USD',
    square_footage: '',
    square_meters: '',
    bedrooms: '',
    bathrooms: '',
    property_type: 'house',
    description: '',
    features: [],
    status: 'active',
    year_built: '',
    lot_size: '',
    parking_spaces: '',
    notes: '',
    images: [],
    floorplans: [], // Added floorplans array
    coordinates: null,
    virtual_tour_url: '',
    sale_property_owner_id: null,
    sales_building_id: null, // New field for sales building
  });

  const [newFeature, setNewFeature] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isUploadingFloorplan, setIsUploadingFloorplan] = useState(false); // New state for floorplan upload
  const [areaValue, setAreaValue] = useState('');
  const [areaUnit, setAreaUnit] = useState('sq_ft');
  const [salesManagers, setSalesManagers] = useState([]);
  const [salePropertyOwners, setSalePropertyOwners] = useState([]);
  const [salesBuildings, setSalesBuildings] = useState([]);
  const [selectedManagerIds, setSelectedManagerIds] = useState([]);
  const [isSaving, setIsSaving] = useState(false); // Renamed from isGeocodingAddress to better reflect its use for saving state

  useEffect(() => {
    async function loadRelatedData() {
        const [managers, ownersData, buildingsData] = await Promise.all([
          SalesManager.list(),
          SalePropertyOwner.list(),
          SalesBuilding.list(),
        ]);
        setSalesManagers(managers.map(m => ({ value: m.id, label: m.name })));
        setSalePropertyOwners(ownersData.map(o => ({ value: o.id, label: o.name })));
        setSalesBuildings(buildingsData || []);
    }
    loadRelatedData();

    if (property) {
        if (property.square_footage) {
            setAreaValue(property.square_footage);
            setAreaUnit('sq_ft');
        } else if (property.square_meters) {
            setAreaValue(property.square_meters);
            setAreaUnit('sq_m');
        }
        
        if (assignments && property.id) {
            const currentManagerIds = assignments
                .filter(a => a.sale_property_id === property.id)
                .map(a => a.sales_manager_id);
            setSelectedManagerIds(currentManagerIds);
        }
    }
  }, [property, assignments]);

  const getCurrentAddressConfig = () => {
    return addressConfigs[formData.country] || addressConfigs.default;
  };

  const geocodeAddress = async (addressData) => {
    const { address, city, country, region, postalCode } = addressData;
    if (!address || !city || !country) return null;
    
    const fullAddress = `${address}, ${city}${region ? ', ' + region : ''}${postalCode ? ', ' + postalCode : ''}, ${country}`;
    
    try {
      const response = await InvokeLLM({
          prompt: `Geocode the following address and return only the JSON object with latitude and longitude: ${fullAddress}`,
          response_json_schema: {
              type: "object",
              properties: {
                  latitude: { type: "number" },
                  longitude: { type: "number" }
              },
              required: ["latitude", "longitude"]
          }
      });
      return response;
    } catch (error) {
      console.error("Error geocoding address:", error);
      return null;
    }
  };

  const handleAreaChange = (value, unit) => {
    setAreaValue(value);
    setAreaUnit(unit);
    
    const parsedValue = parseFloat(value);

    if (unit === 'sq_ft') {
      setFormData(prev => ({
        ...prev,
        square_footage: parsedValue || null,
        square_meters: parsedValue ? (parsedValue / SQ_FEET_IN_METER) : null,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        square_meters: parsedValue || null,
        square_footage: parsedValue ? (parsedValue * SQ_FEET_IN_METER) : null,
      }));
    }
  };

  const handleCountryChange = (country) => {
    setFormData(prev => ({ ...prev, country, region: '', postalCode: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true); // Indicate saving process has started

    let finalData = {
      ...formData,
      listing_price: parseFloat(formData.listing_price) || 0,
      square_footage: parseFloat(formData.square_footage) || null,
      square_meters: parseFloat(formData.square_meters) || null,
      bedrooms: parseInt(formData.bedrooms) || null,
      bathrooms: parseFloat(formData.bathrooms) || null,
      year_built: parseInt(formData.year_built) || null,
      lot_size: parseFloat(formData.lot_size) || null,
      parking_spaces: parseInt(formData.parking_spaces) || null,
      sale_property_owner_id: formData.sale_property_owner_id || null, // Ensure null if not selected
      sales_building_id: formData.sales_building_id || null, // Ensure null if not selected
    };
    
    // Geocode address if coordinates are missing or if any essential address fields changed
    if (!finalData.coordinates || property?.address !== formData.address || property?.city !== formData.city || property?.country !== formData.country || property?.region !== formData.region || property?.postalCode !== formData.postalCode) {
      const coords = await geocodeAddress(finalData);
      if (coords && coords.latitude && coords.longitude) {
        finalData.coordinates = coords;
      } else {
        // If geocoding fails, ensure coordinates are null if they were previously
        if (!finalData.coordinates) finalData.coordinates = null;
        console.warn("Geocoding failed, using existing coordinates or null.");
      }
    }

    setIsSaving(false); // Indicate saving process has finished
    onSubmit(finalData, selectedManagerIds);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addFeature = () => {
    if (newFeature.trim() && !formData.features.includes(newFeature.trim())) {
      setFormData(prev => ({
        ...prev,
        features: [...prev.features, newFeature.trim()]
      }));
      setNewFeature('');
    }
  };

  const removeFeature = (index) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (JPG, PNG, etc.)');
      return;
    }

    setIsUploadingImage(true);
    try {
      const { file_url } = await UploadFile({ file });
      const newImage = {
        name: file.name,
        url: file_url,
        description: file.name
      };
      
      setFormData(prev => ({
        ...prev,
        images: [...(prev.images || []), newImage]
      }));
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("Failed to upload image. Please try again.");
    }
    setIsUploadingImage(false);
    e.target.value = '';
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleFloorplanUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (JPG, PNG, etc.)');
      return;
    }

    setIsUploadingFloorplan(true);
    try {
      const { file_url } = await UploadFile({ file });
      const newFloorplan = {
        name: file.name,
        url: file_url,
        description: file.name
      };
      setFormData(prev => ({
        ...prev,
        floorplans: [...(prev.floorplans || []), newFloorplan]
      }));
    } catch (error) {
      console.error("Error uploading floorplan:", error);
      alert("Failed to upload floorplan. Please try again.");
    }
    setIsUploadingFloorplan(false);
    e.target.value = '';
  };

  const removeFloorplan = (index) => {
    setFormData(prev => ({
      ...prev,
      floorplans: prev.floorplans.filter((_, i) => i !== index)
    }));
  };

  const currentConfig = getCurrentAddressConfig();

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
              <Building className="w-5 h-5 text-slate-600" />
              {property ? 'Edit Property Listing' : 'Add New Property Listing'}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-700">Basic Information</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Property Name / Title *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Luxury Downtown Villa"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="sales_building_id">Building (Optional)</Label>
                  <Select value={formData.sales_building_id || ''} onValueChange={(value) => handleChange('sales_building_id', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Assign to a building" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>None</SelectItem>
                      {salesBuildings.map(b => (
                        <SelectItem key={b.id} value={b.id}>
                          {b.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="property_type">Property Type</Label>
                  <Select value={formData.property_type} onValueChange={(value) => handleChange('property_type', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="house">House</SelectItem>
                      <SelectItem value="apartment">Apartment</SelectItem>
                      <SelectItem value="condo">Condo</SelectItem>
                      <SelectItem value="townhouse">Townhouse</SelectItem>
                      <SelectItem value="villa">Villa</SelectItem>
                      <SelectItem value="penthouse">Penthouse</SelectItem>
                      <SelectItem value="studio">Studio</SelectItem>
                      <SelectItem value="land">Land</SelectItem>
                      <SelectItem value="commercial">Commercial</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
               <div className="space-y-2">
                  <Label htmlFor="sale_property_owner_id">Property Owner</Label>
                  <Select value={formData.sale_property_owner_id || ''} onValueChange={(value) => handleChange('sale_property_owner_id', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select an owner..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>None</SelectItem>
                      {salePropertyOwners.map(owner => (
                        <SelectItem key={owner.value} value={owner.value}>
                          {owner.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
            </div>
            </div>

            {/* Address Information with Dynamic Fields */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-700">Address Information</h3>
              
              <div className="space-y-2">
                <Label htmlFor="country">Country *</Label>
                <Select value={formData.country || ''} onValueChange={handleCountryChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map(country => (
                      <SelectItem key={country.code} value={country.name}>
                        {country.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="address">Street Address *</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    placeholder="123 Main Street"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => handleChange('city', e.target.value)}
                    placeholder="London"
                    required
                  />
                </div>
              </div>

              {/* Dynamic Address Fields Based on Country */}
              {formData.country && (
                <div className="grid md:grid-cols-2 gap-6">
                  {currentConfig.fields.includes('state') && (
                    <div className="space-y-2">
                      <Label htmlFor="region">{currentConfig.labels.state || 'State'}</Label>
                      <Input
                        id="region"
                        value={formData.region}
                        onChange={(e) => handleChange('region', e.target.value)}
                        placeholder={currentConfig.labels.state || 'State'}
                      />
                    </div>
                  )}
                  {currentConfig.fields.includes('province') && (
                    <div className="space-y-2">
                      <Label htmlFor="region">{currentConfig.labels.province || 'Province'}</Label>
                      <Input
                        id="region"
                        value={formData.region}
                        onChange={(e) => handleChange('region', e.target.value)}
                        placeholder={currentConfig.labels.province || 'Province'}
                      />
                    </div>
                  )}
                  {currentConfig.fields.includes('county') && (
                    <div className="space-y-2">
                      <Label htmlFor="region">{currentConfig.labels.county || 'County'}</Label>
                      <Input
                        id="region"
                        value={formData.region}
                        onChange={(e) => handleChange('region', e.target.value)}
                        placeholder={currentConfig.labels.county || 'County'}
                      />
                    </div>
                  )}
                  {currentConfig.fields.includes('emirate') && (
                    <div className="space-y-2">
                      <Label htmlFor="region">{currentConfig.labels.emirate || 'Emirate'}</Label>
                      <Input
                        id="region"
                        value={formData.region}
                        onChange={(e) => handleChange('region', e.target.value)}
                        placeholder={currentConfig.labels.emirate || 'Emirate'}
                      />
                    </div>
                  )}
                  {currentConfig.fields.includes('department') && (
                    <div className="space-y-2">
                      <Label htmlFor="region">{currentConfig.labels.department || 'Department'}</Label>
                      <Input
                        id="region"
                        value={formData.region}
                        onChange={(e) => handleChange('region', e.target.value)}
                        placeholder={currentConfig.labels.department || 'Department'}
                      />
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <Label htmlFor="postalCode">
                      {currentConfig.labels.zipCode || currentConfig.labels.postcode || currentConfig.labels.postalCode || 'Postal Code'}
                    </Label>
                    <Input
                      id="postalCode"
                      value={formData.postalCode}
                      onChange={(e) => handleChange('postalCode', e.target.value)}
                      placeholder={currentConfig.labels.zipCode || currentConfig.labels.postcode || currentConfig.labels.postalCode || 'Postal Code'}
                    />
                  </div>
                </div>
              )}

              {/* Geocoding Information */}
              <div className="flex items-center gap-4">
                <span className="text-sm text-slate-600">
                  📍 Map location will be automatically generated on save.
                </span>
                {formData.coordinates && (
                  <span className="text-sm text-green-600">
                    ✓ Location previously saved ({formData.coordinates.latitude.toFixed(4)}, {formData.coordinates.longitude.toFixed(4)}).
                  </span>
                )}
              </div>
            </div>

            {/* Pricing */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-700">Pricing</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="listing_price">Listing Price *</Label>
                  <Input
                    id="listing_price"
                    type="number"
                    value={formData.listing_price}
                    onChange={(e) => handleChange('listing_price', e.target.value)}
                    placeholder="500000"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Select value={formData.currency} onValueChange={(value) => handleChange('currency', value)}>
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
            </div>

            {/* Property Details */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-700">Property Details</h3>
              <div className="grid md::grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bedrooms">Bedrooms</Label>
                  <Input
                    id="bedrooms"
                    type="number"
                    value={formData.bedrooms}
                    onChange={(e) => handleChange('bedrooms', e.target.value)}
                    placeholder="3"
                    min="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bathrooms">Bathrooms</Label>
                  <Input
                    id="bathrooms"
                    type="number"
                    step="0.5"
                    value={formData.bathrooms}
                    onChange={(e) => handleChange('bathrooms', e.target.value)}
                    placeholder="2.5"
                    min="0"
                  />
                </div>

                {/* Combined Area Input with Unit Selection */}
                <div className="space-y-2 col-span-2 grid grid-cols-3 gap-2 items-end">
                    <div className="col-span-2">
                        <Label htmlFor="area">Area</Label>
                        <Input
                            id="area"
                            type="number"
                            value={areaValue}
                            onChange={(e) => handleAreaChange(e.target.value, areaUnit)}
                            placeholder="2000"
                        />
                    </div>
                    <div>
                        <Select value={areaUnit} onValueChange={(value) => handleAreaChange(areaValue, value)}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="sq_ft">sq ft</SelectItem>
                                <SelectItem value="sq_m">sq m</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="year_built">Year Built</Label>
                  <Input
                    id="year_built"
                    type="number"
                    value={formData.year_built}
                    onChange={(e) => handleChange('year_built', e.target.value)}
                    placeholder="2020"
                    min="1800"
                    max={new Date().getFullYear()}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lot_size">Lot Size (sq ft)</Label>
                  <Input
                    id="lot_size"
                    type="number"
                    value={formData.lot_size}
                    onChange={(e) => handleChange('lot_size', e.target.value)}
                    placeholder="5000"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="parking_spaces">Parking Spaces</Label>
                  <Input
                    id="parking_spaces"
                    type="number"
                    value={formData.parking_spaces}
                    onChange={(e) => handleChange('parking_spaces', e.target.value)}
                    placeholder="2"
                    min="0"
                  />
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-700">Features</h3>
              <div className="flex gap-2">
                <Input
                  value={newFeature}
                  onChange={(e) => setNewFeature(e.target.value)}
                  placeholder="Add a feature (e.g., Swimming Pool)"
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                />
                <Button type="button" onClick={addFeature} variant="outline">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {formData.features.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded-md text-sm">
                      <span>{feature}</span>
                      <button
                        type="button"
                        onClick={() => removeFeature(index)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Property Images */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-700">Property Images</h3>
              
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={isUploadingImage}
                    className="flex-1"
                  />
                  {isUploadingImage && (
                    <div className="flex items-center gap-2 text-blue-600">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Uploading...</span>
                    </div>
                  )}
                </div>
                
                {formData.images && formData.images.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {formData.images.map((image, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={image.url}
                          alt={image.name || `Property image ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border border-slate-200"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <p className="text-xs text-slate-500 mt-1 truncate">
                          {image.name || `Image ${index + 1}`}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                
                <p className="text-sm text-slate-500">
                  Upload property images to showcase the property to potential buyers. The first image will be used as the main display image.
                </p>
              </div>
            </div>

            {/* Floor Plans */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-700">Floor Plans</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleFloorplanUpload}
                    disabled={isUploadingFloorplan}
                    className="flex-1"
                  />
                  {isUploadingFloorplan && (
                    <div className="flex items-center gap-2 text-blue-600">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Uploading...</span>
                    </div>
                  )}
                </div>
                {formData.floorplans && formData.floorplans.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {formData.floorplans.map((floorplan, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={floorplan.url}
                          alt={floorplan.name || `Floor plan ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border border-slate-200"
                        />
                        <button
                          type="button"
                          onClick={() => removeFloorplan(index)}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <p className="text-xs text-slate-500 mt-1 truncate">
                          {floorplan.name || `Floor Plan ${index + 1}`}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-sm text-slate-500">
                  Upload floor plan images. These will be displayed on the property detail page.
                </p>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Property Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Describe the property, its amenities, location benefits, etc..."
                rows={4}
              />
            </div>

            {/* Virtual Tour URL */}
            <div className="space-y-2">
              <Label htmlFor="virtual_tour_url">Virtual Tour URL</Label>
              <Input
                id="virtual_tour_url"
                value={formData.virtual_tour_url}
                onChange={(e) => handleChange('virtual_tour_url', e.target.value)}
                placeholder="https://your-virtual-tour-link.com"
              />
            </div>

            {/* Assigned Sales Managers */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-700">Assigned Sales Managers</h3>
              <MultiSelect
                options={salesManagers}
                selected={selectedManagerIds}
                onChange={setSelectedManagerIds}
                placeholder="Select sales managers..."
              />
            </div>

            {/* Status and Notes */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="status">Listing Status</Label>
                <Select value={formData.status} onValueChange={(value) => handleChange('status', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="sold">Sold</SelectItem>
                      <SelectItem value="withdrawn">Withdrawn</SelectItem>
                    </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Private Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                placeholder="Private notes that won't be shown to buyers..."
                rows={3}
              />
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-3 pt-6">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500">
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                property ? 'Update Listing' : 'Create Listing'
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </motion.div>
  );
}