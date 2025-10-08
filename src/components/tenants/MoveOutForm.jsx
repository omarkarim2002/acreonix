import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CalendarIcon, Upload, Paperclip, X, Loader2, Plus, Trash2, Home, CheckCircle2, AlertTriangle, Camera } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from "@/components/ui/use-toast";
import { UploadFile } from "@/api/integrations";

const defaultInspectionAreas = [
  'Living Room',
  'Kitchen',
  'Bathroom',
  'Bedroom 1',
  'Bedroom 2',
  'Bedroom 3',
  'Hallway',
  'Balcony/Terrace',
  'Storage Areas',
  'Parking Space'
];

const conditionOptions = [
  { value: 'excellent', label: 'Excellent', color: 'bg-green-100 text-green-800' },
  { value: 'good', label: 'Good', color: 'bg-blue-100 text-blue-800' },
  { value: 'fair', label: 'Fair', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'poor', label: 'Poor', color: 'bg-red-100 text-red-800' },
  { value: 'damaged', label: 'Damaged', color: 'bg-red-100 text-red-800' }
];

export default function MoveOutForm({ tenant, property, onSubmit, onCancel }) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    move_out_date: new Date().toISOString().split('T')[0],
    reason_for_leaving: 'end_of_lease',
    security_deposit_held: tenant.security_deposit || 0,
    security_deposit_returned: tenant.security_deposit || 0,
    deductions_amount: 0,
    deductions_reason: '',
    inventory_checklist_notes: '',
    inventory_attachments: [],
    settlement_notes: '',
    final_balance: 0,
    inspection_areas: defaultInspectionAreas.map(area => ({
      area,
      condition: 'good',
      notes: '',
      attachments: []
    })),
    custom_inspection_fields: [],
    utilities_readings: {
      electricity: '',
      gas: '',
      water: '',
      other: ''
    },
    keys_returned: false,
    forwarding_address: '',
    cleaning_required: false,
    repairs_required: '',
    overall_property_condition: 'good'
  });
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDepositChange = (field, value) => {
    const newFormData = { ...formData, [field]: value };
    const returned = parseFloat(newFormData.security_deposit_returned || 0);
    const held = parseFloat(newFormData.security_deposit_held || 0);
    const deductions = Math.max(0, held - returned);
    setFormData({ ...newFormData, deductions_amount: deductions });
  };

  const handleInspectionAreaChange = (index, field, value) => {
    const updatedAreas = [...formData.inspection_areas];
    updatedAreas[index] = { ...updatedAreas[index], [field]: value };
    setFormData(prev => ({ ...prev, inspection_areas: updatedAreas }));
  };

  const addCustomInspectionField = () => {
    const newField = {
      id: Date.now().toString(),
      name: '',
      value: '',
      type: 'text'
    };
    setFormData(prev => ({
      ...prev,
      custom_inspection_fields: [...prev.custom_inspection_fields, newField]
    }));
  };

  const updateCustomInspectionField = (id, updates) => {
    setFormData(prev => ({
      ...prev,
      custom_inspection_fields: prev.custom_inspection_fields.map(field =>
        field.id === id ? { ...field, ...updates } : field
      )
    }));
  };

  const removeCustomInspectionField = (id) => {
    setFormData(prev => ({
      ...prev,
      custom_inspection_fields: prev.custom_inspection_fields.filter(field => field.id !== id)
    }));
  };

  const handleFileUpload = async (files, targetField, areaIndex = null) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      for (const file of files) {
        const { file_url } = await UploadFile({ file });
        const attachment = { name: file.name, url: file_url };

        if (areaIndex !== null) {
          // Upload for specific inspection area
          const updatedAreas = [...formData.inspection_areas];
          updatedAreas[areaIndex].attachments = [...(updatedAreas[areaIndex].attachments || []), attachment];
          setFormData(prev => ({ ...prev, inspection_areas: updatedAreas }));
        } else {
          // Upload for general inventory
          setFormData(prev => ({
            ...prev,
            [targetField]: [...(prev[targetField] || []), attachment]
          }));
        }
      }
      toast({ title: "Files uploaded successfully!" });
    } catch (error) {
      console.error("File upload failed:", error);
      toast({ title: "File upload failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const removeAttachment = (targetField, index, areaIndex = null) => {
    if (areaIndex !== null) {
      const updatedAreas = [...formData.inspection_areas];
      updatedAreas[areaIndex].attachments = updatedAreas[areaIndex].attachments.filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, inspection_areas: updatedAreas }));
    } else {
      setFormData(prev => ({
        ...prev,
        [targetField]: prev[targetField].filter((_, i) => i !== index)
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const tabButtons = [
    { id: 'basic', label: 'Basic Details', icon: Home },
    { id: 'inspection', label: 'Property Inspection', icon: CheckCircle2 },
    { id: 'deposit', label: 'Deposit Settlement', icon: AlertTriangle },
    { id: 'utilities', label: 'Utilities & Keys', icon: Camera }
  ];

  return (
    <Dialog open={true} onOpenChange={onCancel}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-2xl">Process Move-Out for {tenant.name}</DialogTitle>
          <DialogDescription>Complete the move-out process for property: {property.name}</DialogDescription>
        </DialogHeader>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 mb-4">
          {tabButtons.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 overflow-y-auto max-h-[60vh] pr-4">
          {/* Basic Details Tab */}
          {activeTab === 'basic' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="move_out_date">Move-Out Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant={"outline"} className="w-full justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.move_out_date ? format(new Date(formData.move_out_date), "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={new Date(formData.move_out_date)}
                        onSelect={(date) => handleChange('move_out_date', format(date, 'yyyy-MM-dd'))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reason_for_leaving">Reason for Leaving</Label>
                  <Select value={formData.reason_for_leaving} onValueChange={(v) => handleChange('reason_for_leaving', v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="end_of_lease">End of Lease</SelectItem>
                      <SelectItem value="eviction">Eviction</SelectItem>
                      <SelectItem value="mutual_agreement">Mutual Agreement</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="forwarding_address">Forwarding Address</Label>
                <Textarea
                  id="forwarding_address"
                  value={formData.forwarding_address}
                  onChange={(e) => handleChange('forwarding_address', e.target.value)}
                  placeholder="Tenant's new address for correspondence..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="inventory_checklist_notes">General Move-Out Notes</Label>
                <Textarea
                  id="inventory_checklist_notes"
                  value={formData.inventory_checklist_notes}
                  onChange={(e) => handleChange('inventory_checklist_notes', e.target.value)}
                  placeholder="Overall notes about the move-out process..."
                  rows={4}
                />
              </div>
            </div>
          )}

          {/* Property Inspection Tab */}
          {activeTab === 'inspection' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Property Inspection</h3>
                <div className="space-y-2">
                  <Label>Overall Property Condition</Label>
                  <Select value={formData.overall_property_condition} onValueChange={(v) => handleChange('overall_property_condition', v)}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {conditionOptions.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex items-center gap-2">
                            <Badge className={option.color}>{option.label}</Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Inspection Areas */}
              <div className="grid gap-4">
                {formData.inspection_areas.map((area, index) => (
                  <Card key={index} className="p-4">
                    <div className="grid md:grid-cols-3 gap-4 items-start">
                      <div>
                        <Label className="font-medium">{area.area}</Label>
                        <Select 
                          value={area.condition} 
                          onValueChange={(v) => handleInspectionAreaChange(index, 'condition', v)}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {conditionOptions.map(option => (
                              <SelectItem key={option.value} value={option.value}>
                                <Badge className={option.color}>{option.label}</Badge>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Notes</Label>
                        <Textarea
                          value={area.notes}
                          onChange={(e) => handleInspectionAreaChange(index, 'notes', e.target.value)}
                          placeholder="Specific notes for this area..."
                          rows={2}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label>Photos/Documents</Label>
                        <div className="mt-1 space-y-2">
                          <input
                            type="file"
                            multiple
                            accept="image/*,.pdf"
                            onChange={(e) => handleFileUpload(Array.from(e.target.files), 'attachments', index)}
                            className="hidden"
                            id={`area-upload-${index}`}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => document.getElementById(`area-upload-${index}`).click()}
                            disabled={isUploading}
                            className="w-full"
                          >
                            {isUploading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Camera className="w-4 h-4 mr-2" />}
                            Add Photos
                          </Button>
                          {area.attachments && area.attachments.length > 0 && (
                            <div className="space-y-1">
                              {area.attachments.map((file, fileIndex) => (
                                <div key={fileIndex} className="flex items-center justify-between p-1 bg-slate-50 rounded text-xs">
                                  <span className="truncate">{file.name}</span>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6"
                                    onClick={() => removeAttachment('attachments', fileIndex, index)}
                                  >
                                    <X className="w-3 h-3" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Custom Inspection Fields */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-semibold">Custom Inspection Fields</h4>
                  <Button type="button" variant="outline" size="sm" onClick={addCustomInspectionField}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Custom Field
                  </Button>
                </div>
                {formData.custom_inspection_fields.map((field) => (
                  <div key={field.id} className="flex gap-2 items-end">
                    <div className="flex-1">
                      <Label>Field Name</Label>
                      <Input
                        value={field.name}
                        onChange={(e) => updateCustomInspectionField(field.id, { name: e.target.value })}
                        placeholder="Field name"
                      />
                    </div>
                    <div className="w-32">
                      <Label>Type</Label>
                      <Select value={field.type} onValueChange={(value) => updateCustomInspectionField(field.id, { type: value })}>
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
                        onChange={(e) => updateCustomInspectionField(field.id, { value: e.target.value })}
                        placeholder="Field value"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeCustomInspectionField(field.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <Label htmlFor="repairs_required">Repairs Required</Label>
                <Textarea
                  id="repairs_required"
                  value={formData.repairs_required}
                  onChange={(e) => handleChange('repairs_required', e.target.value)}
                  placeholder="List any repairs needed before next tenancy..."
                  rows={3}
                />
              </div>
            </div>
          )}

          {/* Deposit Settlement Tab */}
          {activeTab === 'deposit' && (
            <div className="space-y-6">
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold text-lg mb-4">Security Deposit Settlement</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Deposit Held</Label>
                    <Input type="number" value={formData.security_deposit_held} disabled className="bg-slate-100" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="security_deposit_returned">Deposit to Return</Label>
                    <Input
                      id="security_deposit_returned"
                      type="number"
                      value={formData.security_deposit_returned}
                      onChange={(e) => handleDepositChange('security_deposit_returned', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Deductions</Label>
                    <Input type="number" value={formData.deductions_amount} disabled className="bg-slate-100" />
                  </div>
                </div>
                {formData.deductions_amount > 0 && (
                  <div className="space-y-2 mt-4">
                    <Label htmlFor="deductions_reason">Reason for Deductions</Label>
                    <Textarea
                      id="deductions_reason"
                      value={formData.deductions_reason}
                      onChange={(e) => handleChange('deductions_reason', e.target.value)}
                      placeholder="e.g., Unpaid rent, damages to property, cleaning costs..."
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="settlement_notes">Settlement Notes</Label>
                <Textarea
                  id="settlement_notes"
                  value={formData.settlement_notes}
                  onChange={(e) => handleChange('settlement_notes', e.target.value)}
                  placeholder="e.g., Final utility bills paid, outstanding rent, etc."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="final_balance">Final Balance</Label>
                <Input
                  id="final_balance"
                  type="number"
                  value={formData.final_balance}
                  onChange={(e) => handleChange('final_balance', e.target.value)}
                />
                <p className="text-xs text-slate-500">Enter final amount. Use a positive value if tenant owes you, and a negative value if you owe the tenant.</p>
              </div>
            </div>
          )}

          {/* Utilities & Keys Tab */}
          {activeTab === 'utilities' && (
            <div className="space-y-6">
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold text-lg mb-4">Utility Meter Readings</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="electricity">Electricity Reading</Label>
                    <Input
                      id="electricity"
                      value={formData.utilities_readings.electricity}
                      onChange={(e) => handleChange('utilities_readings', { ...formData.utilities_readings, electricity: e.target.value })}
                      placeholder="kWh reading"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gas">Gas Reading</Label>
                    <Input
                      id="gas"
                      value={formData.utilities_readings.gas}
                      onChange={(e) => handleChange('utilities_readings', { ...formData.utilities_readings, gas: e.target.value })}
                      placeholder="Gas meter reading"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="water">Water Reading</Label>
                    <Input
                      id="water"
                      value={formData.utilities_readings.water}
                      onChange={(e) => handleChange('utilities_readings', { ...formData.utilities_readings, water: e.target.value })}
                      placeholder="Water meter reading"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="other_utility">Other Utilities</Label>
                    <Input
                      id="other_utility"
                      value={formData.utilities_readings.other}
                      onChange={(e) => handleChange('utilities_readings', { ...formData.utilities_readings, other: e.target.value })}
                      placeholder="Other utility readings"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="keys_returned"
                  checked={formData.keys_returned}
                  onCheckedChange={(checked) => handleChange('keys_returned', checked)}
                />
                <Label htmlFor="keys_returned">All keys returned</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="cleaning_required"
                  checked={formData.cleaning_required}
                  onCheckedChange={(checked) => handleChange('cleaning_required', checked)}
                />
                <Label htmlFor="cleaning_required">Professional cleaning required</Label>
              </div>

              {/* General Attachments */}
              <div className="space-y-2">
                <Label>Additional Documents (Move-out forms, receipts, etc.)</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    multiple
                    onChange={(e) => handleFileUpload(Array.from(e.target.files), 'inventory_attachments')}
                    className="hidden"
                    id="general-upload"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('general-upload').click()}
                    disabled={isUploading}
                    className="flex-1"
                  >
                    {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                    Upload Files
                  </Button>
                </div>
                {formData.inventory_attachments.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {formData.inventory_attachments.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-slate-50 rounded-md text-sm">
                        <a href={file.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-600 hover:underline">
                          <Paperclip className="h-4 w-4" />
                          {file.name}
                        </a>
                        <Button type="button" variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeAttachment('inventory_attachments', index)}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
          <Button onClick={handleSubmit}>Complete Move-Out</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}