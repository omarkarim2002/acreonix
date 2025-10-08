import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Tenant } from '@/api/entities';
import { Property } from '@/api/entities';
import { MaintenanceRequest } from '@/api/entities';
import { TenantLogin } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LogOut, Home, Wrench, Building2, UserCircle } from 'lucide-react';
import TenantMaintenanceForm from '../components/tenants/TenantMaintenanceForm';
import { format } from 'date-fns';

const statusColors = {
  submitted: "bg-blue-100 text-blue-800 border-blue-200",
  in_progress: "bg-amber-100 text-amber-800 border-amber-200",
  completed: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-gray-100 text-gray-800 border-gray-200",
};

export default function TenantPortal() {
  const [tenantInfo, setTenantInfo] = useState(null);
  const [propertyInfo, setPropertyInfo] = useState(null);
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadPortalData();
  }, []);

  const loadPortalData = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      const tenantProfile = await Tenant.filter({ email: user.email }, '', 1);
      if (tenantProfile.length > 0) {
        setTenantInfo(tenantProfile[0]);
        const property = await Property.get(tenantProfile[0].property_id);
        setPropertyInfo(property);
        const maintenanceRequests = await MaintenanceRequest.filter({ tenant_id: tenantProfile[0].id }, '-submitted_date');
        setRequests(maintenanceRequests);
      }
    } catch (error) {
      console.error("Error loading tenant portal data:", error);
    }
    setIsLoading(false);
  };
  
  const handleLogout = async () => {
    await User.logout();
    window.location.reload();
  };
  
  if (isLoading) {
    return <div className="flex justify-center items-center h-screen bg-slate-50"><p>Loading Tenant Portal...</p></div>;
  }

  if (!tenantInfo) {
    return <div className="flex justify-center items-center h-screen bg-slate-50"><p>Could not find tenant information for your account.</p></div>;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white/90 backdrop-blur-sm border-b border-slate-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Home className="w-8 h-8 text-slate-700" />
            <div>
              <h1 className="text-xl font-bold text-slate-800">Tenant Portal</h1>
              <p className="text-sm text-slate-600">Welcome, {tenantInfo.name}</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleLogout}><LogOut className="w-4 h-4 mr-2" /> Sign Out</Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6 space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Building2 className="w-5 h-5 text-slate-600" /> Your Residence</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold text-slate-800">{propertyInfo?.name}</p>
            <p className="text-slate-600">{propertyInfo?.address}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2"><Wrench className="w-5 h-5 text-slate-600" /> Maintenance Requests</CardTitle>
            <Button onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : 'New Request'}
            </Button>
          </CardHeader>
          <CardContent>
            {showForm && <TenantMaintenanceForm tenantInfo={tenantInfo} onSubmitted={() => { loadPortalData(); setShowForm(false); }} />}
            
            <div className="mt-6 space-y-4">
              {requests.length === 0 ? (
                <p className="text-center text-slate-500 py-4">You have no maintenance requests.</p>
              ) : (
                requests.map(req => (
                  <div key={req.id} className="p-4 border rounded-lg bg-white">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-slate-800">{req.title}</p>
                        <p className="text-sm text-slate-500">Submitted: {format(new Date(req.submitted_date), 'MMM d, yyyy')}</p>
                      </div>
                      <Badge className={statusColors[req.status]}>{req.status.replace('_', ' ')}</Badge>
                    </div>
                    <p className="text-sm text-slate-600 mt-2">{req.description}</p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}