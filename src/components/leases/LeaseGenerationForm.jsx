import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { jsPDF } from 'jspdf';
import { UploadFile } from '@/api/integrations';
import { useToast } from "@/components/ui/use-toast";
import { format } from "date-fns";
import { formatCurrency } from '@/components/utils/currency';
import { AlertCircle, User, Users, FileText, X } from 'lucide-react';

export default function LeaseGenerationForm({ lease, property, tenant, allTenants, onClose, onSavePdf }) {
  const { toast } = useToast();
  const [content, setContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [generatedPdf, setGeneratedPdf] = useState(null);
  
  // States for new features
  const [additionalTenantIds, setAdditionalTenantIds] = useState([]);
  const [clauses, setClauses] = useState({
    pets: false,
    smoking: false,
    subletting: false,
  });

  const otherTenantsOnProperty = allTenants.filter(t => t.property_id === property.id && t.id !== tenant.id && t.status === 'active');

  useEffect(() => {
    const initialContent = generateLeaseContent();
    setContent(initialContent);
  }, [clauses, additionalTenantIds]);

  const handleAdditionalTenantToggle = (tenantId) => {
    setAdditionalTenantIds(prev =>
      prev.includes(tenantId) ? prev.filter(id => id !== tenantId) : [...prev, tenantId]
    );
  };

  const handleClauseToggle = (clause) => {
    setClauses(prev => ({ ...prev, [clause]: !prev[clause] }));
  };

  const getClauseText = () => {
    let text = "\n\n--- Standard Clauses ---\n\n";
    if (clauses.pets) {
      text += "1. Pet Policy: No pets are allowed on the premises without the prior written consent of the Landlord.\n\n";
    }
    if (clauses.smoking) {
      text += "2. Smoking Policy: Smoking of any substance is strictly prohibited inside the property.\n\n";
    }
    if (clauses.subletting) {
      text += "3. Subletting: The Tenant shall not sublet the property or assign this lease without the prior written consent of the Landlord.\n\n";
    }
    return text;
  };

  const generateLeaseContent = () => {
    const allSelectedTenants = [tenant, ...otherTenantsOnProperty.filter(t => additionalTenantIds.includes(t.id))];
    const tenantNames = allSelectedTenants.map(t => t.name).join(', ');

    const leaseContent = `
      LEASE AGREEMENT

      This Lease Agreement ("Agreement") is made and entered into on ${format(new Date(), 'MMMM d, yyyy')}, by and between:

      Landlord: ${property?.owner?.name || 'The Landlord'}
      Tenant(s): ${tenantNames}

      1. PROPERTY. Landlord leases to Tenant the premises located at:
         ${property.address}

      2. TERM. The term of this lease is from ${format(new Date(lease.lease_start_date), 'MMMM d, yyyy')} to ${format(new Date(lease.lease_end_date), 'MMMM d, yyyy')}.

      3. RENT. Tenant agrees to pay a rent of ${formatCurrency(lease.rent_amount, lease.currency)} per ${lease.rent_frequency}.
         Total rent for the term is estimated. Rent is due on the 1st day of each period.

      4. SECURITY DEPOSIT. Tenant has deposited ${formatCurrency(lease.security_deposit, lease.currency)} with Landlord as a security deposit.

      5. LATE FEES. A late fee of ${formatCurrency(lease.late_fee_amount, lease.currency)} will be charged for payments made after a ${lease.grace_period_days}-day grace period.

      ${getClauseText()}

      CUSTOM TERMS:
      ${lease.lease_terms || 'No additional terms specified.'}


      Signatures:

      _________________________
      Landlord

      _________________________
      Tenant(s)
    `;
    return leaseContent.trim();
  };

  const handleGeneratePdf = async () => {
    setIsGenerating(true);
    const doc = new jsPDF();
    const splitText = doc.splitTextToSize(content, 180);
    doc.text(splitText, 10, 10);
    const pdfBlob = doc.output('blob');
    setGeneratedPdf(pdfBlob);
    setIsGenerating(false);
    toast({ title: "PDF Preview Generated", description: "Review the PDF and save it." });
  };

  const handleSave = async () => {
    if (!generatedPdf) {
      toast({ title: "Error", description: "Please generate the PDF first.", variant: "destructive" });
      return;
    }
    setIsSaving(true);
    try {
      const { file_url } = await UploadFile({ file: new File([generatedPdf], `lease-${lease.id}.pdf`, { type: 'application/pdf' }) });
      onSavePdf(lease, file_url, additionalTenantIds);
      toast({ title: "Success", description: "Lease document saved and attached." });
    } catch (error) {
      console.error("Error saving PDF:", error);
      toast({ title: "Save Failed", description: "Could not upload the lease document.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <FileText className="w-5 h-5" /> Generate Lease Document
          </DialogTitle>
          <DialogDescription>
            For {property.name} - Primary Tenant: {tenant.name}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4 max-h-[70vh]">
          {/* Left Panel: Options */}
          <div className="space-y-4">
            {/* Multi-Tenant Selection */}
            {otherTenantsOnProperty.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2"><Users className="w-4 h-4" /> Additional Tenants</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm text-slate-500">Select other tenants to include in this lease agreement.</p>
                  {otherTenantsOnProperty.map(t => (
                    <div key={t.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`tenant-${t.id}`}
                        checked={additionalTenantIds.includes(t.id)}
                        onCheckedChange={() => handleAdditionalTenantToggle(t.id)}
                      />
                      <Label htmlFor={`tenant-${t.id}`}>{t.name}</Label>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Standard Clauses */}
            <Card>
                <CardHeader>
                  <CardTitle className="text-base">Standard Clauses</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="pets" checked={clauses.pets} onCheckedChange={() => handleClauseToggle('pets')} />
                    <Label htmlFor="pets">Pet Policy</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="smoking" checked={clauses.smoking} onCheckedChange={() => handleClauseToggle('smoking')} />
                    <Label htmlFor="smoking">Smoking Policy</Label>
                  </div>
                   <div className="flex items-center space-x-2">
                    <Checkbox id="subletting" checked={clauses.subletting} onCheckedChange={() => handleClauseToggle('subletting')} />
                    <Label htmlFor="subletting">Subletting Clause</Label>
                  </div>
                </CardContent>
            </Card>

             <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Review Content</AlertTitle>
              <AlertDescription>
                The lease content is auto-generated. Please review and edit the text on the right before creating the PDF.
              </AlertDescription>
            </Alert>
          </div>
          
          {/* Right Panel: Content Editor */}
          <div className="flex flex-col">
            <Label htmlFor="lease-content" className="mb-2">Lease Content</Label>
            <ScrollArea className="flex-grow border rounded-md h-96">
                <Textarea
                    id="lease-content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full h-full min-h-[400px] resize-none border-0 focus-visible:ring-0"
                />
            </ScrollArea>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleGeneratePdf} disabled={isGenerating}>
            {isGenerating ? 'Generating...' : 'Preview PDF'}
          </Button>
          <Button onClick={handleSave} disabled={!generatedPdf || isSaving}>
            {isSaving ? 'Saving...' : 'Attach to Lease'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}