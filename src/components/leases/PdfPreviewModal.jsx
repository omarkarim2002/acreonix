import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Paperclip, FileText, Loader2 } from 'lucide-react';
import { Lease } from "@/api/entities";

export default function PdfPreviewModal({ 
  isOpen, 
  onClose, 
  pdfContent, 
  lease, 
  onAttachToLease, 
  onDownload 
}) {
  const [isAttaching, setIsAttaching] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  if (!isOpen || !pdfContent) return null;

  const handleAttachToLease = async () => {
    setIsAttaching(true);
    try {
      // Create a PDF blob from the HTML content
      const blob = new Blob([pdfContent], { type: 'text/html' });
      const file = new File([blob], `lease-${lease.id}-${Date.now()}.html`, { type: 'text/html' });
      
      // Create attachment object
      const attachment = {
        name: `Generated Lease Document - ${new Date().toLocaleDateString()}.html`,
        url: URL.createObjectURL(blob),
        type: 'text/html'
      };

      // Update lease with new attachment
      const updatedAttachments = [...(lease.attachments || []), attachment];
      await Lease.update(lease.id, { 
        ...lease, 
        attachments: updatedAttachments 
      });
      
      if (onAttachToLease) {
        onAttachToLease(attachment);
      }
      
      onClose();
    } catch (error) {
      console.error("Error attaching document to lease:", error);
    } finally {
      setIsAttaching(false);
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      if (onDownload) {
        await onDownload(pdfContent);
      } else {
        // Default download behavior
        const blob = new Blob([pdfContent], { type: 'text/html' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `lease-document-${lease.id}.html`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
      onClose();
    } catch (error) {
      console.error("Error downloading document:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Generated Lease Document Preview
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 flex flex-col gap-4 overflow-hidden">
          {/* Preview Area */}
          <Card className="flex-1 overflow-hidden">
            <CardContent className="p-4 h-full">
              <div className="w-full h-96 border border-slate-200 rounded-lg overflow-auto bg-white">
                <iframe
                  srcDoc={pdfContent}
                  className="w-full h-full"
                  title="Lease Document Preview"
                  style={{ minHeight: '400px' }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-center gap-4 pt-4 border-t">
            <Button
              onClick={handleAttachToLease}
              disabled={isAttaching}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {isAttaching ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Attaching...
                </>
              ) : (
                <>
                  <Paperclip className="w-4 h-4 mr-2" />
                  Attach to Lease
                </>
              )}
            </Button>
            
            <Button
              onClick={handleDownload}
              disabled={isDownloading}
              variant="outline"
            >
              {isDownloading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Downloading...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Download PDF
                </>
              )}
            </Button>
            
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}