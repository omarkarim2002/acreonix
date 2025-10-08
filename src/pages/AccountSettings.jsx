import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserCog, Save, Shield, Bell } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/components/contexts/LanguageContext';

const createPageUrl = (pageName) => {
  return `/${pageName}`;
};

export default function AccountSettings() {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      setUserData(user);
    } catch (error) {
      console.error("Error loading user:", error);
    }
    setIsLoading(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await User.updateMyUserData(userData);
      setCurrentUser(userData);
    } catch (error) {
      console.error("Error saving user data:", error);
    }
    setIsSaving(false);
  };

  const handleChange = (field, value) => {
    setUserData(prev => ({ ...prev, [field]: value }));
  };

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 min-h-screen">
        <div className="max-w-2xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-slate-200 rounded w-1/3"></div>
            <div className="h-32 bg-slate-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
            {t('accountSettings')}
          </h1>
          <p className="text-slate-600 font-medium">
            Manage your personal account information and preferences
          </p>
        </div>

        {/* Personal Information */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-800">
              <UserCog className="w-5 h-5 text-slate-600" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                value={userData.full_name || ''}
                onChange={(e) => handleChange('full_name', e.target.value)}
                placeholder="Your full name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={userData.email || ''}
                disabled
                className="bg-slate-50 text-slate-500"
              />
              <p className="text-xs text-slate-500">Email cannot be changed</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={userData.phone || ''}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone">Timezone</Label>
              <Input
                id="timezone"
                value={userData.timezone || ''}
                onChange={(e) => handleChange('timezone', e.target.value)}
                placeholder="America/New_York"
              />
            </div>

            <Button 
              onClick={handleSave} 
              disabled={isSaving}
              className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600"
            >
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-800">
              <Bell className="w-5 h-5 text-slate-600" />
              Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Email Notifications</Label>
                <p className="text-sm text-slate-500">Receive email updates about your properties</p>
              </div>
              <Switch
                checked={userData.email_notifications !== false}
                onCheckedChange={(value) => handleChange('email_notifications', value)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Weekly Reports</Label>
                <p className="text-sm text-slate-500">Get weekly financial summaries</p>
              </div>
              <Switch
                checked={userData.weekly_reports !== false}
                onCheckedChange={(value) => handleChange('weekly_reports', value)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Maintenance Alerts</Label>
                <p className="text-sm text-slate-500">Get notified about property maintenance</p>
              </div>
              <Switch
                checked={userData.maintenance_alerts !== false}
                onCheckedChange={(value) => handleChange('maintenance_alerts', value)}
              />
            </div>

            <Button 
              onClick={handleSave} 
              disabled={isSaving}
              className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600"
            >
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Preferences'}
            </Button>
          </CardContent>
        </Card>

        {/* Security */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-800">
              <Shield className="w-5 h-5 text-slate-600" />
              Security & Privacy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label className="text-base">Account Role</Label>
                <p className="text-sm text-slate-600 capitalize">{currentUser?.role || 'User'}</p>
              </div>
              
              <p className="text-sm text-slate-500">
                Authentication is managed through Google Sign-In for enhanced security.
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                <div>
                  <Label className="text-base">Privacy Policy</Label>
                  <p className="text-sm text-slate-500">
                    Review how we handle your personal data and your rights under GDPR
                  </p>
                </div>
                <Link to={createPageUrl("PrivacyPolicy")}>
                  <Button variant="outline" size="sm">
                    <Shield className="w-4 h-4 mr-2" />
                    View Policy
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}