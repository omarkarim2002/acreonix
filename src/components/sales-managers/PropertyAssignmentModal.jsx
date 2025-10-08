import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Building, MapPin, DollarSign } from "lucide-react";
import { useCurrency } from "@/components/contexts/CurrencyContext";
import { convertCurrency, formatCurrency } from "@/components/utils/currency";

export default function PropertyAssignmentModal({ manager, availableProperties, existingAssignments, onAssign, onClose }) {
  const [selectedPropertyId, setSelectedPropertyId] = useState('');
  const [assignmentType, setAssignmentType] = useState('primary');
  const [commissionSplit, setCommissionSplit] = useState('');
  const [targetSaleDate, setTargetSaleDate] = useState('');
  const [marketingBudget, setMarketingBudget] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [notes, setNotes] = useState('');
  const { globalCurrency } = useCurrency();

  // Filter out already assigned properties
  const assignedPropertyIds = existingAssignments.map(a => a.sale_property_id);
  const unassignedProperties = availableProperties.filter(p => !assignedPropertyIds.includes(p.id));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedPropertyId) return;

    onAssign({
      sales_manager_id: manager.id,
      sale_property_id: selectedPropertyId,
      assignment_type: assignmentType,
      commission_split: parseFloat(commissionSplit) || null,
      target_sale_date: targetSaleDate || null,
      marketing_budget: parseFloat(marketingBudget) || null,
      currency: currency,
      notes: notes.trim() || null
    });
  };

  const selectedProperty = availableProperties.find(p => p.id === selectedPropertyId);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Assign Property to {manager.name}</DialogTitle>
          <DialogDescription>
            Select a property and configure the assignment details.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Property Selection */}
          <div className="space-y-3">
            <Label>Select Property *</Label>
            {unassignedProperties.length === 0 ? (
              <div className="text-center py-6 text-slate-500">
                <Building className="w-12 h-12 mx-auto mb-2" />
                <p>All available properties are already assigned to this manager.</p>
              </div>
            ) : (
              <>
                <Select value={selectedPropertyId} onValueChange={setSelectedPropertyId} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a property to assign..." />
                  </SelectTrigger>
                  <SelectContent>
                    {unassignedProperties.map(property => (
                      <SelectItem key={property.id} value={property.id}>
                        <div className="flex items-center justify-between w-full">
                          <span>{property.name}</span>
                          <span className="text-xs text-slate-500 ml-2">
                            {formatCurrency(convertCurrency(property.listing_price || 0, property.currency, globalCurrency), globalCurrency, { maximumFractionDigits: 0 })}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Selected Property Preview */}
                {selectedProperty && (
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Building className="w-5 h-5 text-slate-600 mt-1" />
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-800">{selectedProperty.name}</h4>
                        <div className="flex items-center gap-1 text-sm text-slate-600 mt-1">
                          <MapPin className="w-3 h-3" />
                          <span>{selectedProperty.address}</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-slate-600 mt-1">
                          <DollarSign className="w-3 h-3" />
                          <span>{formatCurrency(selectedProperty.listing_price || 0, selectedProperty.currency, { maximumFractionDigits: 0 })}</span>
                          <Badge className="ml-2" variant="outline">{selectedProperty.status}</Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Assignment Details */}
          {selectedPropertyId && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Assignment Type</Label>
                  <Select value={assignmentType} onValueChange={setAssignmentType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="primary">Primary Agent</SelectItem>
                      <SelectItem value="secondary">Secondary Agent</SelectItem>
                      <SelectItem value="team">Team Assignment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Commission Split (%)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={commissionSplit}
                    onChange={(e) => setCommissionSplit(e.target.value)}
                    placeholder="50.0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Target Sale Date</Label>
                  <Input
                    type="date"
                    value={targetSaleDate}
                    onChange={(e) => setTargetSaleDate(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Marketing Budget</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      min="0"
                      value={marketingBudget}
                      onChange={(e) => setMarketingBudget(e.target.value)}
                      placeholder="5000"
                      className="flex-1"
                    />
                    <Select value={currency} onValueChange={setCurrency}>
                      <SelectTrigger className="w-20">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="GBP">GBP</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="AED">AED</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Assignment Notes</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Special instructions, marketing strategy, client preferences, etc..."
                  rows={3}
                />
              </div>
            </>
          )}

          {/* Current Assignments */}
          {existingAssignments.length > 0 && (
            <div className="space-y-2">
              <Label>Current Assignments ({existingAssignments.length})</Label>
              <ScrollArea className="max-h-32">
                <div className="space-y-2">
                  {existingAssignments.map((assignment, index) => {
                    const property = availableProperties.find(p => p.id === assignment.sale_property_id);
                    return (
                      <div key={index} className="flex items-center justify-between p-2 bg-blue-50 rounded text-sm">
                        <span>{property?.name || 'Unknown Property'}</span>
                        <Badge className={assignment.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                          {assignment.status}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!selectedPropertyId || unassignedProperties.length === 0}>
              Assign Property
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}