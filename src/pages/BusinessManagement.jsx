import React, { useState, useEffect } from 'react';
import { BusinessAccount } from '@/api/entities';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Building, Plus, Users, Settings, Crown, CreditCard } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function BusinessManagement() {
  const [businessAccount, setBusinessAccount] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    business_name: '',
    business_type: 'property_management',
    address: '',
    phone: '',
    license_number: '',
    subscription_plan: 'starter',
    max_employees: 5
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      // Check if user has a business account
      const businessAccounts = await BusinessAccount.filter({ business_owner_email: user.email });
      if (businessAccounts.length > 0) {
        setBusinessAccount(businessAccounts[0]);
        setFormData(businessAccounts[0]);
      } else {
        setFormData(prev => ({ ...prev, business_owner_email: user.email }));
      }
    } catch (error) {
      console.error("Error loading business data:", error);
    }
    setIsLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (businessAccount) {
        const updated = await BusinessAccount.update(businessAccount.id, formData);
        setBusinessAccount(updated);
      } else {
        const created = await BusinessAccount.create({
          ...formData,
          business_owner_email: currentUser.email
        });
        setBusinessAccount(created);
      }
      setIsEditing(false);
    } catch (error) {
      console.error("Error saving business account:", error);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubscriptionChange = async (newPlan) => {
    try {
      const updatedData = { ...businessAccount, subscription_plan: newPlan };
      const planLimits = { starter: 5, professional: 25, enterprise: 100 };
      updatedData.max_employees = planLimits[newPlan];
      
      const updated = await BusinessAccount.update(businessAccount.id, updatedData);
      setBusinessAccount(updated);
      setFormData(updated);
    } catch (error) {
      console.error("Error updating subscription:", error);
    }
  };

  const subscriptionFeatures = {
    starter: { max_employees: 5, price: '$29/month', features: ['Up to 5 employees', 'Basic reporting', 'Standard support'] },
    professional: { max_employees: 25, price: '$89/month', features: ['Up to 25 employees', 'Advanced analytics', 'Priority support', 'Custom branding'] },
    enterprise: { max_employees: 100, price: '$199/month', features: ['Up to 100 employees', 'Full API access', 'Dedicated support', 'White-label options'] }
  };

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 min-h-screen">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-slate-200 rounded w-1/3"></div>
            <div className="h-32 bg-slate-200 rounded"></div>
            <div className="h-32 bg-slate-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
              Business Management
            </h1>
            <p className="text-slate-600 font-medium">
              Configure your property management business settings
            </p>
          </div>
          {businessAccount && (
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              <Crown className="w-4 h-4 mr-1" />
              Business Owner
            </Badge>
          )}
        </div>

        {!businessAccount ? (
          /* Setup Business Account */
          <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-800">
                <Building className="w-5 h-5 text-slate-600" />
                Set Up Your Business Account
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="business_name">Business Name *</Label>
                    <Input
                      id="business_name"
                      value={formData.business_name}
                      onChange={(e) => handleChange('business_name', e.target.value)}
                      placeholder="Premier Property Management"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="business_type">Business Type</Label>
                    <Select value={formData.business_type} onValueChange={(value) => handleChange('business_type', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="property_management">Property Management</SelectItem>
                        <SelectItem value="real_estate">Real Estate Agency</SelectItem>
                        <SelectItem value="investment">Investment Company</SelectItem>
                        <SelectItem value="individual">Individual Investor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Business Address</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    placeholder="123 Business St, Suite 100, City, State 12345"
                    rows={3}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Business Phone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="license_number">License Number</Label>
                    <Input
                      id="license_number"
                      value={formData.license_number}
                      onChange={(e) => handleChange('license_number', e.target.value)}
                      placeholder="PM12345"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Business Account
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : (
          /* Existing Business Account */
          <div className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="flex items-center gap-2 text-slate-800">
                    <Building className="w-5 h-5 text-slate-600" />
                    Business Information
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(!isEditing)}
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    {isEditing ? 'Cancel' : 'Edit'}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="business_name">Business Name *</Label>
                        <Input
                          id="business_name"
                          value={formData.business_name}
                          onChange={(e) => handleChange('business_name', e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="business_type">Business Type</Label>
                        <Select value={formData.business_type} onValueChange={(value) => handleChange('business_type', value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="property_management">Property Management</SelectItem>
                            <SelectItem value="real_estate">Real Estate Agency</SelectItem>
                            <SelectItem value="investment">Investment Company</SelectItem>
                            <SelectItem value="individual">Individual Investor</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">Business Address</Label>
                      <Textarea
                        id="address"
                        value={formData.address}
                        onChange={(e) => handleChange('address', e.target.value)}
                        rows={3}
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="phone">Business Phone</Label>
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) => handleChange('phone', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="license_number">License Number</Label>
                        <Input
                          id="license_number"
                          value={formData.license_number}
                          onChange={(e) => handleChange('license_number', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-3">
                      <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600">
                        Save Changes
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label className="text-sm text-slate-500">Business Name</Label>
                      <p className="font-semibold text-slate-800">{businessAccount.business_name}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-slate-500">Business Type</Label>
                      <p className="font-semibold text-slate-800 capitalize">{businessAccount.business_type.replace('_', ' ')}</p>
                    </div>
                    <div className="md:col-span-2">
                      <Label className="text-sm text-slate-500">Address</Label>
                      <p className="font-semibold text-slate-800">{businessAccount.address || 'Not provided'}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-slate-500">Phone</Label>
                      <p className="font-semibold text-slate-800">{businessAccount.phone || 'Not provided'}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-slate-500">License Number</Label>
                      <p className="font-semibold text-slate-800">{businessAccount.license_number || 'Not provided'}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Subscription Plan */}
            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-800">
                  <CreditCard className="w-5 h-5 text-slate-600" />
                  Subscription Plan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  {Object.entries(subscriptionFeatures).map(([plan, details]) => (
                    <div
                      key={plan}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        businessAccount.subscription_plan === plan
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                      onClick={() => handleSubscriptionChange(plan)}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-bold text-slate-800 capitalize">{plan}</h3>
                        {businessAccount.subscription_plan === plan && (
                          <Badge className="bg-blue-100 text-blue-800">Current</Badge>
                        )}
                      </div>
                      <p className="text-2xl font-bold text-slate-900 mb-2">{details.price}</p>
                      <ul className="space-y-1 text-sm text-slate-600">
                        {details.features.map((feature, i) => (
                          <li key={i}>• {feature}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}