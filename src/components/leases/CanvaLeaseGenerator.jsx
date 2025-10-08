import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { User } from "@/api/entities";
import { canvaAuth } from "@/api/functions";
import { Palette, Download, ExternalLink, Loader2, CheckCircle, X } from 'lucide-react';

export default function CanvaLeaseGenerator({ lease, tenant, property, onClose, onSave }) {
  const [isConnected, setIsConnected] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedDesign, setGeneratedDesign] = useState(null);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  React.useEffect(() => {
    checkCanvaConnection();
  }, []);

  const checkCanvaConnection = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      setIsConnected(!!user.canva_tokens?.access_token);
    } catch (error) {
      console.error('Error checking Canva connection:', error);
    }
  };

  const handleConnectCanva = async () => {
    if (isConnecting) return; // Prevent multiple clicks
    
    setIsConnecting(true);
    setError(null);
    
    try {
      const { data } = await canvaAuth({ action: 'auth-url' });
      // Open Canva OAuth in popup
      const popup = window.open(data.authUrl, 'canva-auth', 'width=600,height=700,scrollbars=yes,resizable=yes');
      
      // Poll for popup closure (indicating successful auth)
      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          // Recheck connection status after a brief delay
          setTimeout(() => {
            checkCanvaConnection();
            setIsConnecting(false);
          }, 1000);
        }
      }, 1000);
      
      // Timeout after 5 minutes
      setTimeout(() => {
        if (!popup.closed) {
          popup.close();
          clearInterval(checkClosed);
          setIsConnecting(false);
          setError('Connection timeout. Please try again.');
        }
      }, 300000);
      
    } catch (error) {
      console.error('Error connecting to Canva:', error);
      let errorMessage = 'Failed to connect to Canva. Please try again.';
      // Check for the specific rate limit error message
      if (error.response?.data?.error?.includes('Rate limit exceeded')) {
        errorMessage = 'Too many requests. Please wait a moment before trying again.';
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }
      setError(errorMessage);
      setIsConnecting(false);
    }
  };

  const handleDisconnectCanva = async () => {
    try {
      await canvaAuth({ action: 'disconnect' });
      setIsConnected(false);
      setGeneratedDesign(null);
    } catch (error) {
      console.error('Error disconnecting from Canva:', error);
    }
  };

  const handleGenerateLease = async () => {
    setIsGenerating(true);
    setError(null);
    
    try {
      // Prepare lease data for Canva
      const leaseData = {
        tenant_name: tenant?.name || 'N/A',
        tenant_email: tenant?.email || 'N/A',
        property_address: property?.address || 'N/A',
        lease_start_date: lease?.lease_start_date || 'N/A',
        lease_end_date: lease?.lease_end_date || 'N/A',
        monthly_rent: lease?.monthly_rent || 0,
        security_deposit: lease?.security_deposit || 0,
        lease_terms: lease?.lease_terms || 'Standard lease terms apply.',
        today_date: new Date().toLocaleDateString()
      };

      const { data } = await canvaAuth({ 
        action: 'generate-lease',
        leaseData: leaseData
      });

      if (data.success) {
        setGeneratedDesign(data);
        if (onSave) {
          onSave(lease, data.downloadUrl);
        }
      } else {
        setError(data.error || 'Failed to generate lease document');
      }
    } catch (error) {
      console.error('Error generating lease:', error);
      setError(error.response?.data?.error || 'Failed to generate lease document. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Connection Status */}
      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="font-medium">
            {isConnected ? 'Connected to Canva' : 'Not connected to Canva'}
          </span>
        </div>
        {isConnected ? (
          <Button variant="outline" size="sm" onClick={handleDisconnectCanva}>
            Disconnect
          </Button>
        ) : (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleConnectCanva}
            disabled={isConnecting}
          >
            {isConnecting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Connecting...
              </>
            ) : (
              'Connect to Canva'
            )}
          </Button>
        )}
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Generation Section */}
      {isConnected && (
        <div className="space-y-4">
          <div className="p-4 border border-slate-200 rounded-lg">
            <h4 className="font-semibold mb-3">Lease Information Preview:</h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><strong>Tenant:</strong> {tenant?.name || 'N/A'}</div>
              <div><strong>Property:</strong> {property?.name || 'N/A'}</div>
              <div><strong>Start Date:</strong> {lease?.lease_start_date || 'N/A'}</div>
              <div><strong>End Date:</strong> {lease?.lease_end_date || 'N/A'}</div>
              <div><strong>Monthly Rent:</strong> ${lease?.monthly_rent?.toLocaleString() || 'N/A'}</div>
              <div><strong>Security Deposit:</strong> ${lease?.security_deposit?.toLocaleString() || 'N/A'}</div>
            </div>
          </div>

          <Button 
            onClick={handleGenerateLease}
            disabled={isGenerating}
            className="w-full bg-purple-600 hover:bg-purple-700"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating Professional Lease...
              </>
            ) : (
              <>
                <Palette className="w-4 h-4 mr-2" />
                Generate Professional Lease
              </>
            )}
          </Button>
        </div>
      )}

      {/* Generated Design */}
      {generatedDesign && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="font-semibold text-green-800">Lease Generated Successfully!</span>
          </div>
          <div className="flex gap-3 justify-center">
            {generatedDesign.downloadUrl && (
              <Button 
                onClick={() => window.open(generatedDesign.downloadUrl, '_blank')}
                variant="outline"
                size="sm"
              >
                <Download className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
            )}
            <Button 
              onClick={() => window.open(`https://www.canva.com/design/${generatedDesign.designId}/edit`, '_blank')}
              variant="outline"
              size="sm"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Edit in Canva
            </Button>
            <Button onClick={onClose} size="sm">
              Close
            </Button>
          </div>
        </div>
      )}

      {/* Info */}
      <div className="text-sm text-slate-600 p-3 bg-blue-50 rounded-lg">
        <strong>How it works:</strong> Connect your Canva account to automatically generate professional lease documents using your lease data. The generated document will be available for download as a PDF and can be further customized in Canva.
      </div>
    </div>
  );
}