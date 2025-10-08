import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertCircle, Share2 } from 'lucide-react';

export default function SharePropertyDialog({ property, onShare, onCancel }) {
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState('view');
  const [shareHistory, setShareHistory] = useState(false);

  const handleShare = () => {
    if (!email) {
      alert('Please enter an email address.');
      return;
    }
    onShare({
      property_id: property.id,
      shared_with_email: email,
      permission_level: permission,
      share_past_transactions: shareHistory,
    });
  };

  return (
    <Dialog open onOpenChange={onCancel}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5" />
            Share Property
          </DialogTitle>
          <DialogDescription>
            Share "{property.name}" with another user. They will receive a notification to accept the invitation.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="col-span-3"
              placeholder="user@example.com"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="permission" className="text-right">
              Permission
            </Label>
            <Select value={permission} onValueChange={setPermission}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select permission level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="view">View Only</SelectItem>
                <SelectItem value="edit">View & Edit</SelectItem>
                <SelectItem value="full">Full Access</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center space-x-2 pl-4 pt-2">
            <Checkbox id="share-history" checked={shareHistory} onCheckedChange={setShareHistory} />
            <Label htmlFor="share-history" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Share Full Transaction History
            </Label>
          </div>
          <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-md text-xs mt-1">
             <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
             <span>By default, past financial records are hidden. Check this box to grant access to all historical transactions for this property.</span>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
          <Button onClick={handleShare}>Send Invitation</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}