import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Wrench, Upload, File, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { UploadFile } from "@/api/integrations";
import { MaintenanceRequest } from "@/api/entities";

export default function TenantMaintenanceForm({ tenantInfo, onSubmitted }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const { file_url } = await UploadFile({ file });
      const attachment = { name: file.name, url: file_url, type: file.type };
      setAttachments(prev => [...prev, attachment]);
    } catch (error) {
      console.error("Error uploading file:", error);
      toast({ title: "Upload Failed", description: "Could not upload the file.", variant: "destructive" });
    }
    setIsUploading(false);
  };

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description) {
      toast({ title: "Missing Information", description: "Please provide a title and description.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      await MaintenanceRequest.create({
        title,
        description,
        attachments,
        property_id: tenantInfo.property_id,
        tenant_id: tenantInfo.id,
        submitted_date: new Date().toISOString().split('T')[0],
        status: 'submitted',
        priority: 'medium', // Default priority
        category: 'other', // Default category
      });
      toast({ title: "Request Submitted!", description: "Your maintenance request has been sent to property management." });
      onSubmitted(); // Callback to refresh the list
      setTitle('');
      setDescription('');
      setAttachments([]);
    } catch (error) {
      console.error("Error submitting request:", error);
      toast({ title: "Submission Failed", description: "Could not submit your request.", variant: "destructive" });
    }
    setIsSubmitting(false);
  };

  return (
    <Card className="bg-white/95 backdrop-blur-sm border-slate-200 shadow-xl mt-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-800">
          <Wrench className="w-5 h-5 text-slate-600" />
          Submit a New Maintenance Request
        </CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Issue Title *</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Leaky kitchen sink" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Detailed Description *</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Please describe the issue in as much detail as possible..." rows={4} required />
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label>Attach Photos</Label>
              <div className="relative">
                <input type="file" onChange={handleFileUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" disabled={isUploading} accept="image/*" />
                <Button type="button" variant="outline" disabled={isUploading}>
                  <Upload className="w-4 h-4 mr-2" />
                  {isUploading ? 'Uploading...' : 'Upload Image'}
                </Button>
              </div>
            </div>
            {attachments.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {attachments.map((attachment, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-2"><File className="w-4 h-4 text-slate-500" /><span className="text-sm text-slate-700 truncate">{attachment.name}</span></div>
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeAttachment(index)} className="h-6 w-6 text-red-500 hover:text-red-700"><Trash2 className="w-3 h-3" /></Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={isSubmitting} className="w-full bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600">
            {isSubmitting ? 'Submitting...' : 'Submit Request'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}