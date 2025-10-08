import React, { useState, useEffect, useCallback } from 'react';
import { SalePropertyOwner } from '@/api/entities';
import { SaleProperty } from '@/api/entities';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Plus, User as UserIcon } from 'lucide-react';
import { useToast } from "@/components/ui/use-toast";
import SalePropertyOwnerForm from '../components/sale-property-owners/SalePropertyOwnerForm';
import SalePropertyOwnerCard from '../components/sale-property-owners/SalePropertyOwnerCard';
import PropertyAssignmentModal from '../components/sale-property-owners/PropertyAssignmentModal';

export default function SalePropertyOwners() {
    const [owners, setOwners] = useState([]);
    const [properties, setProperties] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingOwner, setEditingOwner] = useState(null);
    const [assigningOwner, setAssigningOwner] = useState(null);
    const { toast } = useToast();

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            setCurrentUser(user);
            const [ownersData, propertiesData] = await Promise.all([
                SalePropertyOwner.list('-created_date'),
                SaleProperty.list('-created_date'),
            ]);
            setOwners(ownersData.filter(o => o.created_by_user === user.email));
            setProperties(propertiesData.filter(p => p.created_by_user === user.email));
        } catch (error) {
            console.error("Error loading data:", error);
            toast({ title: "Error", description: "Could not load sale property owners.", variant: "destructive" });
        }
        setIsLoading(false);
    }, [toast]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleSubmit = async (ownerData) => {
        try {
            const dataWithUser = { ...ownerData, created_by_user: currentUser.email };
            if (editingOwner) {
                await SalePropertyOwner.update(editingOwner.id, dataWithUser);
                toast({ title: "Success", description: "Owner updated successfully." });
            } else {
                await SalePropertyOwner.create(dataWithUser);
                toast({ title: "Success", description: "Owner created successfully." });
            }
            setShowForm(false);
            setEditingOwner(null);
            loadData();
        } catch (error) {
            console.error("Error saving owner:", error);
            toast({ title: "Error", description: "Failed to save owner.", variant: "destructive" });
        }
    };

    const handleEdit = (owner) => {
        setEditingOwner(owner);
        setShowForm(true);
    };

    const handleDelete = async (ownerId) => {
        if (properties.some(p => p.sale_property_owner_id === ownerId)) {
            toast({ title: "Cannot Delete Owner", description: "This owner is assigned to one or more properties. Please reassign them first.", variant: "destructive"});
            return;
        }
        if (window.confirm("Are you sure you want to delete this owner?")) {
            try {
                await SalePropertyOwner.delete(ownerId);
                toast({ title: "Success", description: "Owner deleted." });
                loadData();
            } catch (error) {
                console.error("Error deleting owner:", error);
                toast({ title: "Error", description: "Failed to delete owner.", variant: "destructive" });
            }
        }
    };
    
    const handleAssignProperties = async (owner, selectedPropertyIds) => {
        try {
            const updates = selectedPropertyIds.map(propId => 
                SaleProperty.update(propId, { sale_property_owner_id: owner.id })
            );
            await Promise.all(updates);
            toast({ title: "Success", description: `Properties assigned to ${owner.name}.`});
            setAssigningOwner(null);
            loadData();
        } catch(error) {
            console.error("Error assigning properties:", error);
            toast({ title: "Error", description: "Failed to assign properties.", variant: "destructive"});
        }
    };

    const getOwnerProperties = (ownerId) => {
        return properties.filter(p => p.sale_property_owner_id === ownerId);
    };

    if (isLoading) {
        return <div className="p-6">Loading...</div>;
    }

    return (
        <div className="p-6 md:p-8 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-slate-800">Sale Property Owners</h1>
                    {!showForm && (
                        <Button onClick={() => { setEditingOwner(null); setShowForm(true); }}>
                            <Plus className="w-5 h-5 mr-2" />
                            Add Owner
                        </Button>
                    )}
                </div>

                {showForm && (
                    <SalePropertyOwnerForm
                        owner={editingOwner}
                        onSubmit={handleSubmit}
                        onCancel={() => { setShowForm(false); setEditingOwner(null); }}
                    />
                )}

                {!showForm && (
                    owners.length > 0 ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {owners.map(owner => (
                                <SalePropertyOwnerCard
                                    key={owner.id}
                                    owner={owner}
                                    properties={getOwnerProperties(owner.id)}
                                    onEdit={() => handleEdit(owner)}
                                    onDelete={() => handleDelete(owner.id)}
                                    onAssignProperties={() => setAssigningOwner(owner)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <UserIcon className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                            <h3 className="text-xl font-semibold text-slate-600">No Sale Property Owners Found</h3>
                            <p className="text-slate-500 mt-2">Click "Add Owner" to create your first one.</p>
                        </div>
                    )
                )}

                {assigningOwner && (
                    <PropertyAssignmentModal
                        owner={assigningOwner}
                        properties={properties.filter(p => !p.sale_property_owner_id || p.sale_property_owner_id === assigningOwner.id)}
                        assignedPropertyIds={getOwnerProperties(assigningOwner.id).map(p => p.id)}
                        onClose={() => setAssigningOwner(null)}
                        onSubmit={(selectedIds) => handleAssignProperties(assigningOwner, selectedIds)}
                    />
                )}
            </div>
        </div>
    );
}