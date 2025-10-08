import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { PropertyOwner } from '@/api/entities';
import { Property } from '@/api/entities';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Plus, User as UserIcon } from 'lucide-react';
import { useToast } from "@/components/ui/use-toast";
import { AnimatePresence, motion } from 'framer-motion';
import { Input } from "@/components/ui/input";
import PropertyOwnerForm from '../components/property-owners/PropertyOwnerForm';
import PropertyOwnerCard from '../components/property-owners/PropertyOwnerCard';
import PropertyOwnerViewModal from '../components/property-owners/PropertyOwnerViewModal';

export default function PropertyOwners() {
    const [owners, setOwners] = useState([]);
    const [properties, setProperties] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingOwner, setEditingOwner] = useState(null);
    const [viewingOwner, setViewingOwner] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const { toast } = useToast();

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            const userEmail = user.email;

            const [ownersData, propertiesData] = await Promise.all([
                PropertyOwner.list('-created_date'),
                Property.list('-created_date')
            ]);
            
            setOwners(ownersData.filter(o => o.created_by_user === userEmail));
            setProperties(propertiesData.filter(p => p.created_by_user === userEmail));

        } catch (error) {
            console.error("Error loading data:", error);
            toast({ title: 'Error', description: 'Failed to load data.', variant: 'destructive' });
        }
        setIsLoading(false);
    }, [toast]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleSubmit = async (ownerData) => {
        try {
            if (editingOwner) {
                await PropertyOwner.update(editingOwner.id, ownerData);
                toast({ title: 'Owner Updated' });
            } else {
                await PropertyOwner.create(ownerData);
                toast({ title: 'Owner Added' });
            }
            setShowForm(false);
            setEditingOwner(null);
            loadData();
        } catch (error) {
            console.error("Error saving owner:", error);
            toast({ title: 'Error', description: 'Failed to save owner.', variant: 'destructive' });
        }
    };

    const handleEdit = (owner) => {
        setEditingOwner(owner);
        setShowForm(true);
    };

    const handleDelete = async (owner) => {
        if (window.confirm(`Are you sure you want to delete ${owner.name}?`)) {
            try {
                await PropertyOwner.delete(owner.id);
                toast({ title: 'Owner Deleted' });
                loadData();
            } catch (error) {
                console.error("Error deleting owner:", error);
                toast({ title: 'Error', description: 'Failed to delete owner.', variant: 'destructive' });
            }
        }
    };
    
    const handleView = (owner) => {
        setViewingOwner(owner);
    };

    const filteredOwners = useMemo(() =>
        owners.filter(owner =>
            owner.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (owner.email && owner.email.toLowerCase().includes(searchQuery.toLowerCase()))
        ),
        [owners, searchQuery]
    );

    return (
        <div className="p-6 md:p-8 min-h-screen">
            <div className="max-w-7xl mx-auto space-y-8">
                <AnimatePresence>
                    {!showForm && (
                        <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}>
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                <div>
                                    <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">Property Owners</h1>
                                    <p className="text-slate-600 font-medium">Manage the owners of your properties</p>
                                </div>
                                <Button onClick={() => { setEditingOwner(null); setShowForm(true); }}>
                                    <Plus className="w-5 h-5 mr-2" />
                                    Add Owner
                                </Button>
                            </div>
                            <div className="mt-6">
                                <Input
                                    placeholder="Search owners by name or email..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="max-w-md"
                                />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <AnimatePresence mode="wait">
                    {showForm ? (
                        <motion.div key="form" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                            <PropertyOwnerForm
                                owner={editingOwner}
                                onSubmit={handleSubmit}
                                onCancel={() => { setShowForm(false); setEditingOwner(null); }}
                            />
                        </motion.div>
                    ) : (
                        <motion.div key="list" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                            {isLoading ? (
                                <p>Loading...</p>
                            ) : filteredOwners.length > 0 ? (
                                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {filteredOwners.map(owner => (
                                        <PropertyOwnerCard
                                            key={owner.id}
                                            owner={owner}
                                            properties={properties}
                                            onEdit={handleEdit}
                                            onDelete={handleDelete}
                                            onView={handleView}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <UserIcon className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                                    <h3 className="text-xl font-semibold text-slate-600">No property owners found</h3>
                                    <p className="text-slate-500 mt-2">Click "Add Owner" to get started.</p>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            
            {viewingOwner && (
                <PropertyOwnerViewModal 
                    ownerData={viewingOwner} 
                    onClose={() => setViewingOwner(null)} 
                />
            )}
        </div>
    );
}