
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Download, Loader2, ListTree, Database } from 'lucide-react';
import { useToast } from "@/components/ui/use-toast";
import { User } from '@/api/entities';

// Import all entities that can be exported
import { Property } from '@/api/entities';
import { Tenant } from '@/api/entities';
import { Transaction } from '@/api/entities';
import { PropertyOwner } from '@/api/entities';
import { Lease } from '@/api/entities';
import { MaintenanceRequest } from '@/api/entities';
import { Vendor } from '@/api/entities';
import { SaleProperty } from '@/api/entities';
import { SalePropertyOwner } from '@/api/entities';
import { SalesManager } from '@/api/entities';
import { FinanceAccount } from '@/api/entities';
import { Building } from '@/api/entities';

const entityOptions = [
  { id: 'properties', name: 'Properties', entity: Property },
  { id: 'tenants', name: 'Tenants', entity: Tenant },
  { id: 'transactions', name: 'Transactions', entity: Transaction },
  { id: 'rental_owners', name: 'Rental Owners', entity: PropertyOwner },
  { id: 'leases', name: 'Leases', entity: Lease },
  { id: 'maintenance_requests', name: 'Maintenance Requests', entity: MaintenanceRequest },
  { id: 'vendors', name: 'Vendors', entity: Vendor },
  { id: 'sale_properties', name: 'Sale Properties', entity: SaleProperty },
  { id: 'sale_property_owners', name: 'Sales Owners', entity: SalePropertyOwner },
  { id: 'sales_managers', name: 'Sales Managers', entity: SalesManager },
  { id: 'finance_accounts', name: 'Finance Accounts', entity: FinanceAccount },
  { id: 'buildings', name: 'Buildings', entity: Building },
];

export default function DataDownload() {
  const [selectedEntities, setSelectedEntities] = useState([]);
  const [isDownloading, setIsDownloading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await User.me();
        setCurrentUser(user);
      } catch (error) {
        console.error("Failed to fetch user", error);
        toast({
          title: "Authentication Error",
          description: "Could not verify user. Please refresh and try again.",
          variant: "destructive",
        });
      }
    };
    fetchUser();
  }, [toast]);

  const handleSelectionChange = (entityId, checked) => {
    if (checked) {
      setSelectedEntities(prev => [...prev, entityId]);
    } else {
      setSelectedEntities(prev => prev.filter(id => id !== entityId));
    }
  };

  const jsonToCsv = (items) => {
    if (!items || items.length === 0) return '';
    
    const excludedKeys = ['id', 'created_date', 'updated_date', 'created_by_user', 'created_by', 'business_owner_email', 'password_hash', 'temporary_password'];
    const header = Object.keys(items[0]).filter(key => !excludedKeys.includes(key) && !key.endsWith('_id'));
    
    // Handle nested objects/arrays by stringifying them
    const csv = items.map(row => header.map(fieldName => {
        let value = row[fieldName] === null || row[fieldName] === undefined ? '' : row[fieldName];
        if (typeof value === 'object' && value !== null) {
            value = JSON.stringify(value);
        }
        // Escape quotes by doubling them
        return `"${String(value).replace(/"/g, '""')}"`;
    }).join(','));
    
    csv.unshift(header.join(','));
    return csv.join('\r\n');
  };

  const downloadFile = (content, fileName, fileType) => {
    const blob = new Blob([content], { type: fileType });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleDownload = async () => {
    if (!currentUser) {
        toast({ title: "User not found", description: "Please refresh the page and try again.", variant: "destructive" });
        return;
    }
    if (selectedEntities.length === 0) {
      toast({
        title: "No Selection",
        description: "Please select at least one data type to download.",
        variant: "destructive",
      });
      return;
    }

    setIsDownloading(true);

    try {
      for (const entityId of selectedEntities) {
        const option = entityOptions.find(opt => opt.id === entityId);
        if (option && option.entity) {
          toast({
            title: `Fetching ${option.name}...`,
            description: "Preparing your data for download.",
          });
          // Filter records by the current user
          const records = await option.entity.filter({ created_by_user: currentUser.email });
          if (records.length > 0) {
            const csvData = jsonToCsv(records);
            downloadFile(csvData, `${option.id}_export_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv;charset=utf-8;');
          } else {
            toast({
              title: `No Data for ${option.name}`,
              description: "There were no records to export for this selection.",
            });
          }
        }
      }
      toast({
        title: "Download Complete",
        description: "Your selected data files have been downloaded.",
        variant: "success",
      });
    } catch (error) {
      console.error("Error downloading data:", error);
      toast({
        title: "Download Failed",
        description: "An error occurred while exporting your data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  };
  
  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedEntities(entityOptions.map(opt => opt.id));
    } else {
      setSelectedEntities([]);
    }
  };

  const allSelected = selectedEntities.length === entityOptions.length;

  return (
    <div className="p-6 md:p-8 min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <Database className="w-12 h-12 mx-auto text-slate-400 mb-4" />
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
            Data Download
          </h1>
          <p className="text-slate-600 mt-2 max-w-2xl mx-auto">
            Select the data you want to export. Each selection will be downloaded as a separate CSV file.
          </p>
        </div>

        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                    <ListTree className="w-5 h-5 text-slate-600" />
                    Select Data to Export
                </CardTitle>
                <div className="flex items-center space-x-2">
                    <Checkbox
                      id="select-all"
                      checked={allSelected}
                      onCheckedChange={handleSelectAll}
                    />
                    <Label htmlFor="select-all" className="text-sm font-medium">
                      Select All
                    </Label>
                </div>
            </div>
            <CardDescription>
              Choose the datasets you wish to download.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {entityOptions.map((option) => (
                <div key={option.id} className="flex items-center space-x-2 p-3 bg-slate-50 rounded-lg border hover:bg-slate-100 transition-colors">
                  <Checkbox
                    id={option.id}
                    checked={selectedEntities.includes(option.id)}
                    onCheckedChange={(checked) => handleSelectionChange(option.id, checked)}
                  />
                  <Label htmlFor={option.id} className="w-full cursor-pointer text-sm font-medium text-slate-800">
                    {option.name}
                  </Label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        <div className="text-center">
            <Button
                onClick={handleDownload}
                disabled={isDownloading || selectedEntities.length === 0}
                size="lg"
                className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600 shadow-lg"
            >
                {isDownloading ? (
                    <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Processing...
                    </>
                ) : (
                    <>
                        <Download className="mr-2 h-5 w-5" />
                        Download Selected ({selectedEntities.length})
                    </>
                )}
            </Button>
        </div>
      </div>
    </div>
  );
}
