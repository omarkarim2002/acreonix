import React, { useState, useEffect } from 'react';
import { PropertyShare } from '@/api/entities';
import { Property } from '@/api/entities';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Trash2, Edit, Users, Building2 } from 'lucide-react';
import { useToast } from "@/components/ui/use-toast";

export default function SharedByMe() {
  const [shares, setShares] = useState([]);
  const [properties, setProperties] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);

      const [sharesData, propertiesData] = await Promise.all([
        PropertyShare.filter({ shared_by_email: user.email }),
        Property.list()
      ]);

      setShares(sharesData || []);
      setProperties(propertiesData || []);
    } catch (error) {
      console.error("Error loading shared data:", error);
    }
    setIsLoading(false);
  };

  const getPropertyName = (propertyId) => {
    const property = properties.find(p => p.id === propertyId);
    return property?.name || 'Unknown Property';
  };

  const handlePermissionChange = async (shareId, newPermission) => {
    try {
      await PropertyShare.update(shareId, { permission_level: newPermission });
      toast({ title: "Success", description: "Permission updated successfully." });
      loadData();
    } catch (error) {
      console.error("Error updating permission:", error);
      toast({ title: "Error", description: "Failed to update permission.", variant: "destructive" });
    }
  };

  const handleRevokeAccess = async (shareId) => {
    if (window.confirm("Are you sure you want to revoke access for this user?")) {
      try {
        await PropertyShare.delete(shareId);
        toast({ title: "Success", description: "Access has been revoked." });
        loadData();
      } catch (error) {
        console.error("Error revoking access:", error);
        toast({ title: "Error", description: "Failed to revoke access.", variant: "destructive" });
      }
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'accepted':
        return <Badge className="bg-green-100 text-green-800">Accepted</Badge>;
      case 'pending':
        return <Badge className="bg-amber-100 text-amber-800">Pending</Badge>;
      case 'declined':
        return <Badge className="bg-red-100 text-red-800">Declined</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return <div className="p-4">Loading...</div>;
  }

  return (
    <div className="space-y-4">
      {shares.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-16 h-16 mx-auto mb-4 text-slate-300" />
          <h3 className="text-xl font-semibold text-slate-600 mb-2">You haven't shared any properties</h3>
          <p className="text-slate-500">Share a property from the "My Properties" tab to collaborate.</p>
        </div>
      ) : (
        shares.map(share => (
          <Card key={share.id} className="bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-3">
                  <Building2 className="w-5 h-5 text-slate-500" />
                  <p className="font-semibold text-slate-800">{getPropertyName(share.property_id)}</p>
                </div>
                <div className="flex items-center gap-3 pl-8">
                  <p className="text-sm text-slate-600">Shared with: <span className="font-medium">{share.shared_with_email}</span></p>
                  {getStatusBadge(share.status)}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-36">
                  <Select
                    value={share.permission_level}
                    onValueChange={(value) => handlePermissionChange(share.id, value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="view">Can View</SelectItem>
                      <SelectItem value="edit">Can View & Edit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => handleRevokeAccess(share.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}