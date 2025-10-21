import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MultiSelect } from "@/components/ui/MultiSelect";
import { useToast } from "@/components/ui/use-toast";

export default function PropertyAssignmentModal({ owner, properties = [], assignedPropertyIds, onClose, onSubmit }) {
    const [selectedIds, setSelectedIds] = useState(assignedPropertyIds || []);
    const { toast } = useToast();

    const propertyOptions = (properties || []).map(p => ({
        value: p.id,
        label: p.name,
    }));

    const handleSubmit = () => {
        onSubmit(selectedIds);
    };

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Assign Properties to {owner.name}</DialogTitle>
                    <DialogDescription>
                        Select the properties this owner is associated with for sales listings.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <MultiSelect
                        options={propertyOptions}
                        selected={selectedIds}
                        onChange={setSelectedIds}
                        placeholder="Select properties..."
                    />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSubmit}>Save Assignments</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}