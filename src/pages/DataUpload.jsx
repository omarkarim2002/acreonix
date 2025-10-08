
import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Upload, FileText, Loader2, AlertCircle } from 'lucide-react';
import DataReviewModal from '@/components/data-upload/DataReviewModal';
import { useToast } from "@/components/ui/use-toast";
import { UploadFile, ExtractDataFromUploadedFile } from "@/api/integrations";

// Import all entities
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


const entityMap = {
  properties: Property,
  tenants: Tenant,
  transactions: Transaction,
  rental_owners: PropertyOwner,
  leases: Lease,
  maintenance_requests: MaintenanceRequest,
  vendors: Vendor,
  sale_properties: SaleProperty,
  sale_property_owners: SalePropertyOwner,
  sales_managers: SalesManager,
  finance_accounts: FinanceAccount,
  buildings: Building,
};

const entityOptions = [
  { id: 'properties', name: 'Properties' },
  { id: 'tenants', name: 'Tenants' },
  { id: 'transactions', name: 'Transactions' },
  { id: 'rental_owners', name: 'Rental Owners' },
  { id: 'leases', name: 'Leases' },
  { id: 'maintenance_requests', name: 'Maintenance Requests' },
  { id: 'vendors', name: 'Vendors' },
  { id: 'sale_properties', name: 'Sale Properties' },
  { id: 'sale_property_owners', name: 'Sales Owners' },
  { id: 'sales_managers', name: 'Sales Managers' },
  { id: 'finance_accounts', name: 'Finance Accounts' },
  { id: 'buildings', name: 'Buildings' },
];


export default function DataUpload() {
  const [selectedEntity, setSelectedEntity] = useState('');
  const [file, setFile] = useState(null);
  const [parsedData, setParsedData] = useState([]);
  const [isParsing, setIsParsing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState('');
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false); // Added for modal loading state

  const handleFileChange = (e) => {
    setError('');
    setFile(e.target.files[0]);
  };

  const handleParse = useCallback(async () => {
    if (!file) {
      setError("Please select a file to upload.");
      return;
    }
    if (!selectedEntity) {
      setError("Please select the type of data you are uploading.");
      return;
    }

    setIsParsing(true);
    setError('');

    try {
      // 1. Upload the file to get a URL
      const { file_url } = await UploadFile({ file });
      if (!file_url) {
        throw new Error("File upload failed. The server did not return a URL.");
      }

      // 2. Get the schema for the selected entity
      const Entity = entityMap[selectedEntity];
      const entitySchema = await Entity.schema();
      
      if (!entitySchema || !entitySchema.properties) {
          throw new Error(`Could not retrieve a valid schema for ${selectedEntity}`);
      }

      // 3. Use the AI-powered integration to extract structured data from the CSV
      const extractionResult = await ExtractDataFromUploadedFile({
        file_url: file_url,
        json_schema: {
          type: "object",
          properties: entitySchema.properties
        }
      });

      if (extractionResult.status === 'success' && extractionResult.output) {
        // The output might be a single object with a key containing the array, or the array itself.
        const data = Array.isArray(extractionResult.output) 
          ? extractionResult.output 
          : (typeof extractionResult.output === 'object' && extractionResult.output !== null && Array.isArray(Object.values(extractionResult.output)[0]))
          ? Object.values(extractionResult.output)[0]
          : [];
        
        if (data.length === 0) {
            toast({
                title: "No Data Extracted",
                description: "The AI could not find any records in the file that match the expected format. Please check your file and try again.",
                variant: "destructive"
            });
        } else {
            setParsedData(data);
            setIsModalOpen(true);
        }
      } else {
        throw new Error(extractionResult.details || "Failed to extract data from the file.");
      }
    } catch (e) {
      setError(`Processing Error: ${e.message}`);
      toast({ title: "Processing Failed", description: e.message, variant: "destructive" });
    } finally {
      setIsParsing(false);
    }
  }, [file, selectedEntity, toast]);

  const handleConfirmUpload = async (dataToUpload) => {
    const Entity = entityMap[selectedEntity];
    if (!Entity) {
      toast({ title: "Error", description: "Invalid data type selected.", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      await Entity.bulkCreate(dataToUpload);
      toast({ title: "Success!", description: `${dataToUpload.length} records have been successfully uploaded.` });
    } catch (e) {
      console.error("Bulk create error:", e);
      toast({ title: "Upload Failed", description: `An error occurred: ${e.message}`, variant: "destructive" });
    } finally {
      setIsLoading(false);
      setIsModalOpen(false);
      setFile(null);
      setParsedData([]);
      // Do not reset selectedEntity, user might want to upload another file of the same type
    }
  };

  return (
    <div className="p-6 md:p-8 min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <Upload className="w-12 h-12 mx-auto text-slate-400 mb-4" />
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
            Data Upload & Restore
          </h1>
          <p className="text-slate-600 mt-2 max-w-2xl mx-auto">
            Upload your data from CSV files. This is the recommended way to restore data from a backup.
          </p>
        </div>

        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-slate-600" />
                Upload a CSV File
            </CardTitle>
            <CardDescription>
              Select the data type, choose your CSV file, and we'll help you import it.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Alert variant="info" className="bg-blue-50 border-blue-200 text-blue-800">
              <AlertCircle className="h-4 w-4 !text-blue-600" />
              <AlertTitle>How to Restore from Backup</AlertTitle>
              <AlertDescription>
                First, unzip your downloaded backup file. Then, upload each CSV file from the backup one by one, making sure to select the correct "Data Type" for each file before uploading.
              </AlertDescription>
            </Alert>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            <div className="grid md:grid-cols-2 gap-6 items-end">
              <div className="space-y-2">
                <Label htmlFor="entity-select">Data Type *</Label>
                <Select value={selectedEntity} onValueChange={setSelectedEntity}>
                  <SelectTrigger id="entity-select">
                    <SelectValue placeholder="Select the type of data to upload..." />
                  </SelectTrigger>
                  <SelectContent>
                    {entityOptions.map(opt => (
                      <SelectItem key={opt.id} value={opt.id}>{opt.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="file-upload">CSV File *</Label>
                <Input id="file-upload" type="file" accept=".csv" onChange={handleFileChange} />
              </div>
            </div>
            
            <div className="text-center pt-4">
              <Button
                onClick={handleParse}
                disabled={isParsing || !file || !selectedEntity}
                size="lg"
                className="w-64 bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600 shadow-lg"
              >
                {isParsing ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Processing File...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-5 w-5" />
                    Review & Upload Data
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {isModalOpen && (
        <DataReviewModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          data={parsedData}
          entityType={entityOptions.find(opt => opt.id === selectedEntity)?.name || ''}
          onConfirm={handleConfirmUpload}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}
