import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Lease } from '@/api/entities';
import { LeaseDocument } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { createPageUrl } from '@/utils';
import { 
  FileText, 
  Trash2, 
  Eye, 
  Paperclip, 
  ArrowLeft, 
  AlertTriangle,
  Download
} from 'lucide-react';
import { format } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function LeaseDocuments() {
  const [lease, setLease] = useState(null);
  const [leaseDocuments, setLeaseDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteConfirmation, setDeleteConfirmation] = useState({ isOpen: false, type: null, id: null });
  const location = useLocation();
  const { toast } = useToast();

  const urlParams = new URLSearchParams(location.search);
  const leaseId = urlParams.get('leaseId');

  useEffect(() => {
    if (leaseId) {
      loadDocuments();
    } else {
      setIsLoading(false);
    }
  }, [leaseId]);

  const loadDocuments = async () => {
    setIsLoading(true);
    try {
      const [leaseData, documentsData] = await Promise.all([
        Lease.get(leaseId),
        LeaseDocument.filter({ lease_id: leaseId }, '-generated_date')
      ]);
      setLease(leaseData);
      setLeaseDocuments(documentsData);
    } catch (error) {
      console.error("Error loading documents:", error);
      toast({
        title: "Error",
        description: "Failed to load lease documents.",
        variant: "destructive"
      });
    }
    setIsLoading(false);
  };

  const openDeleteConfirmation = (type, id) => {
    setDeleteConfirmation({ isOpen: true, type, id });
  };

  const handleDelete = async () => {
    const { type, id } = deleteConfirmation;
    try {
      if (type === 'generated') {
        await LeaseDocument.delete(id);
        toast({ title: "Success", description: "Generated document deleted successfully." });
      } else if (type === 'attachment') {
        const updatedAttachments = lease.attachments.filter((_, index) => index !== id);
        await Lease.update(lease.id, { attachments: updatedAttachments });
        toast({ title: "Success", description: "Attachment deleted successfully." });
      }
      setDeleteConfirmation({ isOpen: false, type: null, id: null });
      loadDocuments();
    } catch (error) {
      console.error("Error deleting item:", error);
      toast({
        title: "Error",
        description: `Failed to delete ${type}. Please try again.`,
        variant: "destructive"
      });
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center">
        <p>Loading documents...</p>
      </div>
    );
  }

  if (!lease) {
    return (
      <div className="p-8 text-center">
        <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-red-500" />
        <h2 className="text-xl font-semibold mb-2">Lease Not Found</h2>
        <p className="text-slate-600 mb-4">Could not find the specified lease. Please check the ID and try again.</p>
        <Link to={createPageUrl("LeaseManagement")}>
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Lease Management
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <Link to={createPageUrl("LeaseManagement")} className="text-sm text-slate-600 hover:text-slate-900 inline-flex items-center mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Lease Management
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
            Lease Documents
          </h1>
          <p className="text-slate-600 font-medium mt-2">
            Managing documents for lease at <span className="font-bold text-slate-700">{lease.property?.name || '...'}</span> with tenant <span className="font-bold text-slate-700">{lease.tenant?.name || '...'}</span>
          </p>
        </div>

        {/* Generated Documents */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-800">
              <FileText className="w-5 h-5 text-slate-600" />
              Generated Lease Agreements
            </CardTitle>
          </CardHeader>
          <CardContent>
            {leaseDocuments.length > 0 ? (
              <div className="space-y-3">
                {leaseDocuments.map(doc => (
                  <div key={doc.id} className="p-4 border border-slate-200 rounded-xl flex justify-between items-center hover:bg-slate-50">
                    <div>
                      <h3 className="font-semibold text-slate-800">{doc.document_title}</h3>
                      <p className="text-sm text-slate-500">
                        Generated on {format(new Date(doc.generated_date), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" /> View
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
                          <DialogHeader>
                            <DialogTitle>{doc.document_title}</DialogTitle>
                          </DialogHeader>
                          <iframe
                            srcDoc={doc.generated_content}
                            title={doc.document_title}
                            className="w-full flex-grow border rounded-md"
                          />
                        </DialogContent>
                      </Dialog>
                      <Button variant="destructive" size="sm" onClick={() => openDeleteConfirmation('generated', doc.id)}>
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-slate-500 py-6">No lease agreements have been generated for this lease.</p>
            )}
          </CardContent>
        </Card>

        {/* Uploaded Attachments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-800">
              <Paperclip className="w-5 h-5 text-slate-600" />
              Uploaded Attachments
            </CardTitle>
          </CardHeader>
          <CardContent>
            {lease.attachments && lease.attachments.length > 0 ? (
              <div className="space-y-3">
                {lease.attachments.map((att, index) => (
                  <div key={index} className="p-4 border border-slate-200 rounded-xl flex justify-between items-center hover:bg-slate-50">
                    <div>
                      <h3 className="font-semibold text-slate-800">{att.name}</h3>
                      <p className="text-sm text-slate-500">
                        Type: <Badge variant="secondary">{att.type}</Badge>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a href={att.url} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm">
                          <Download className="w-4 h-4 mr-2" /> Download
                        </Button>
                      </a>
                      <Button variant="destructive" size="sm" onClick={() => openDeleteConfirmation('attachment', index)}>
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-slate-500 py-6">No files have been attached to this lease.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <AlertDialog open={deleteConfirmation.isOpen} onOpenChange={(isOpen) => setDeleteConfirmation(prev => ({ ...prev, isOpen }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the selected {deleteConfirmation.type === 'generated' ? 'document' : 'attachment'}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteConfirmation({ isOpen: false, type: null, id: null })}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}