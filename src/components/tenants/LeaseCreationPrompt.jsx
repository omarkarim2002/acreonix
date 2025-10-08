import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Zap, Clock, ArrowRight } from 'lucide-react';

export default function LeaseCreationPrompt({ tenantName, onCreateNow, onCreateManually, onLater }) {
  return (
    <Dialog open={true} onOpenChange={() => {}}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center text-slate-800">
            🎉 Tenant Created Successfully!
          </DialogTitle>
          <p className="text-center text-slate-600 mt-2">
            {tenantName} has been added. Would you like to create a lease agreement now?
          </p>
        </DialogHeader>

        <div className="py-6 space-y-4">
          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-600 rounded-lg">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-blue-900 mb-2">Auto-Create Lease</h3>
                  <p className="text-blue-800 text-sm mb-3">
                    Pre-fill lease details from tenant information. You'll review before finalizing.
                  </p>
                  <Button 
                    onClick={onCreateNow}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Auto-Create <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-slate-600 rounded-lg">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900 mb-2">Create Manually</h3>
                  <p className="text-slate-600 text-sm mb-3">
                    Start with a blank lease form and fill in all details yourself.
                  </p>
                  <Button 
                    onClick={onCreateManually}
                    variant="outline"
                    className="border-slate-300"
                  >
                    Create Manually <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-amber-200 bg-amber-50">
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-amber-600 rounded-lg">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-amber-900 mb-2">Create Later</h3>
                  <p className="text-amber-800 text-sm mb-3">
                    Skip for now and create the lease agreement at another time.
                  </p>
                  <Button 
                    onClick={onLater}
                    variant="outline"
                    className="border-amber-300"
                  >
                    Maybe Later <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}