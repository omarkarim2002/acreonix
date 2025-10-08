import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Users, X } from "lucide-react";
import { motion } from "framer-motion";
import { User } from "@/api/entities";

const specialtiesList = ["plumbing", "electrical", "hvac", "appliances", "structural", "cosmetic", "safety", "pest_control", "general"];

export default function VendorForm({ vendor, onSubmit, onCancel }) {
  const [formData, setFormData] = useState(vendor || {
    name: '',
    company: '',
    email: '',
    phone: '',
    address: '',
    specialties: [],
    hourly_rate: '',
    currency: 'USD',
    rating: 3,
    is_active: true,
    notes: ''
  });

  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalData = {
      ...formData,
      hourly_rate: parseFloat(formData.hourly_rate) || 0,
      created_by_user: currentUser?.email
    };
    onSubmit(finalData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSpecialtyChange = (specialty, checked) => {
    setFormData(prev => {
      const specialties = checked
        ? [...(prev.specialties || []), specialty]
        : (prev.specialties || []).filter(s => s !== specialty);
      return { ...prev, specialties };
    });
  };

  return (
    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
      <Card className="bg-white/95 backdrop-blur-sm border-slate-200 shadow-xl">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-center"><CardTitle className="flex items-center gap-2 text-slate-800"><Users className="w-5 h-5 text-slate-600" />{vendor ? 'Edit Vendor' : 'Add New Vendor'}</CardTitle><Button variant="ghost" size="icon" onClick={onCancel}><X className="w-4 h-4" /></Button></div>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2"><Label htmlFor="name">Vendor Name *</Label><Input id="name" value={formData.name} onChange={(e) => handleChange('name', e.target.value)} placeholder="John Doe" required /></div>
              <div className="space-y-2"><Label htmlFor="company">Company Name</Label><Input id="company" value={formData.company} onChange={(e) => handleChange('company', e.target.value)} placeholder="JD Plumbing Inc." /></div>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={formData.email} onChange={(e) => handleChange('email', e.target.value)} placeholder="john.doe@example.com" /></div>
              <div className="space-y-2"><Label htmlFor="phone">Phone *</Label><Input id="phone" value={formData.phone} onChange={(e) => handleChange('phone', e.target.value)} placeholder="+1 (555) 123-4567" required /></div>
            </div>
            <div className="space-y-2"><Label htmlFor="address">Address</Label><Textarea id="address" value={formData.address} onChange={(e) => handleChange('address', e.target.value)} placeholder="123 Main St, City, State" rows={2} /></div>
            
            <div className="space-y-3">
              <Label>Specialties</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {specialtiesList.map(specialty => (
                  <div key={specialty} className="flex items-center space-x-2">
                    <Checkbox id={`specialty-${specialty}`} checked={formData.specialties.includes(specialty)} onCheckedChange={(checked) => handleSpecialtyChange(specialty, checked)} />
                    <Label htmlFor={`specialty-${specialty}`} className="text-sm font-normal capitalize">{specialty.replace('_', ' ')}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2"><Label htmlFor="hourly_rate">Hourly Rate</Label><Input id="hourly_rate" type="number" step="0.01" value={formData.hourly_rate} onChange={(e) => handleChange('hourly_rate', e.target.value)} placeholder="75.00" /></div>
              <div className="space-y-2"><Label htmlFor="currency">Currency</Label><Select value={formData.currency} onValueChange={(value) => handleChange('currency', value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="USD">USD ($)</SelectItem><SelectItem value="GBP">GBP (£)</SelectItem><SelectItem value="EUR">EUR (€)</SelectItem><SelectItem value="AED">AED (د.إ)</SelectItem></SelectContent></Select></div>
            </div>
            
            <div className="space-y-2"><Label htmlFor="notes">Notes</Label><Textarea id="notes" value={formData.notes} onChange={(e) => handleChange('notes', e.target.value)} placeholder="Insurance details, availability, etc." rows={3} /></div>
            <div className="flex items-center space-x-2"><Checkbox id="is_active" checked={formData.is_active} onCheckedChange={(checked) => handleChange('is_active', checked)} /><Label htmlFor="is_active">Vendor is Active</Label></div>
          </CardContent>
          <CardFooter className="flex justify-end gap-3 pt-6">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600">{vendor ? 'Update Vendor' : 'Add Vendor'}</Button>
          </CardFooter>
        </form>
      </Card>
    </motion.div>
  );
}