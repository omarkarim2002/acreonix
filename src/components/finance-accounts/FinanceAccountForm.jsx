
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { BookOpen, X } from "lucide-react";
import { motion } from "framer-motion";

export default function FinanceAccountForm({ account, accounts = [], onSubmit, onCancel }) {
  const [formData, setFormData] = useState(account || {
    account_number: '',
    account_name: '',
    account_type: 'expense',
    parent_account_id: '',
    description: '',
    is_active: true,
    default_tax_rate: 0
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalData = {
      ...formData,
      default_tax_rate: parseFloat(formData.default_tax_rate) || 0
    };
    await onSubmit(finalData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Filter parent accounts to only show accounts of the same type (excluding self)
  const potentialParents = (accounts || []).filter(acc => 
    acc.account_type === formData.account_type && acc.id !== account?.id
  );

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
              <BookOpen className="w-5 h-5 text-slate-600" />
              {account ? 'Edit Account' : 'Add New Account'}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="account_number">Account Number *</Label>
                <Input
                  id="account_number"
                  value={formData.account_number}
                  onChange={(e) => handleChange('account_number', e.target.value)}
                  placeholder="1000"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="account_name">Account Name *</Label>
                <Input
                  id="account_name"
                  value={formData.account_name}
                  onChange={(e) => handleChange('account_name', e.target.value)}
                  placeholder="Rental Income"
                  required
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="account_type">Account Type *</Label>
                <Select value={formData.account_type} onValueChange={(value) => handleChange('account_type', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="asset">Asset</SelectItem>
                    <SelectItem value="liability">Liability</SelectItem>
                    <SelectItem value="equity">Equity</SelectItem>
                    <SelectItem value="revenue">Revenue</SelectItem>
                    <SelectItem value="expense">Expense</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="parent_account_id">Parent Account (Optional)</Label>
                <Select value={formData.parent_account_id} onValueChange={(value) => handleChange('parent_account_id', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select parent account" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={null}>None (Main Account)</SelectItem>
                    {potentialParents.map(parent => (
                      <SelectItem key={parent.id} value={parent.id}>
                        {parent.account_number} - {parent.account_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="default_tax_rate">Default Tax Rate (%)</Label>
              <Input
                id="default_tax_rate"
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={formData.default_tax_rate}
                onChange={(e) => handleChange('default_tax_rate', e.target.value)}
                placeholder="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Describe what this account tracks..."
                rows={3}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => handleChange('is_active', checked)}
              />
              <Label htmlFor="is_active">Account is active</Label>
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-3 pt-6">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600">
              {account ? 'Update Account' : 'Create Account'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </motion.div>
  );
}
