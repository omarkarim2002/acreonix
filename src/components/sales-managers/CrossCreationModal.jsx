import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertCircle, Users, Building2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function CrossCreationModal({ managerData, type, onConfirm, onClose }) {
  const isToProperty = type === 'to-property';
  
  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isToProperty ? <Building2 className="w-5 h-5" /> : <Users className="w-5 h-5" />}
            Create Cross-Reference?
          </DialogTitle>
          <DialogDescription>
            We noticed this person doesn't exist as a{' '}
            {isToProperty ? 'Property Manager' : 'Sales Manager'} yet.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>{managerData.name}</strong> has been successfully created as a{' '}
              {isToProperty ? 'Sales Manager' : 'Property Manager'}.
            </AlertDescription>
          </Alert>

          <div className="bg-slate-50 p-4 rounded-lg">
            <p className="text-sm text-slate-600">
              Would you like to also create <strong>{managerData.name}</strong> as a{' '}
              {isToProperty ? 'Property Manager' : 'Sales Manager'}? This will allow them to handle both 
              {isToProperty ? ' rental properties and sales listings' : ' sales listings and rental properties'}.
            </p>
            
            <div className="mt-3 text-xs text-slate-500">
              <p><strong>Name:</strong> {managerData.name}</p>
              <p><strong>Email:</strong> {managerData.email}</p>
              {managerData.phone && <p><strong>Phone:</strong> {managerData.phone}</p>}
              {managerData.company && <p><strong>Company:</strong> {managerData.company}</p>}
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onConfirm(false)}>
            No, Skip This
          </Button>
          <Button onClick={() => onConfirm(true)} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500">
            Yes, Create {isToProperty ? 'Property Manager' : 'Sales Manager'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}