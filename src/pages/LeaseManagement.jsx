
import React, { useState, useEffect, useCallback } from 'react';
import { Lease } from '@/api/entities';
import { Property } from '@/api/entities';
import { Tenant } from '@/api/entities';
import { User } from '@/api/entities';
import { Transaction } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Plus, FileText } from 'lucide-react';
import { useToast } from "@/components/ui/use-toast";
import { format, addMonths, startOfDay, parseISO } from "date-fns";
import LeaseForm from '../components/leases/LeaseForm';
import LeaseCard from '../components/leases/LeaseCard';
import LeaseViewModal from '../components/leases/LeaseViewModal';

export default function LeaseManagement() {
  const [leases, setLeases] = useState([]);
  const [properties, setProperties] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingLease, setEditingLease] = useState(null);
  const [viewingLease, setViewingLease] = useState(null);
  const { toast } = useToast();

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const userEmail = user.email;

      const [leasesData, propertiesData, tenantsData] = await Promise.all([
        Lease.list('-created_date'),
        Property.list(),
        Tenant.list()
      ]);

      const userLeases = leasesData.filter(l => l.created_by_user === userEmail);
      const userProperties = propertiesData.filter(p => p.created_by_user === userEmail);
      const userTenants = tenantsData.filter(t => t.created_by_user === userEmail);

      setLeases(userLeases);
      setProperties(userProperties);
      setTenants(userTenants);

    } catch (error) {
      console.error("Error loading lease management data:", error);
      toast({ title: "Error", description: "Could not load data.", variant: "destructive" });
    }
    setIsLoading(false);
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const generateRentTransactions = async (lease) => {
    // 1. Delete existing rent transactions for this lease to prevent duplicates
    const existingTransactions = await Transaction.filter({ source_lease_id: lease.id });
    for (const tx of existingTransactions) {
      await Transaction.delete(tx.id);
    }

    // 2. Generate new transactions
    const { lease_start_date, lease_end_date, rent_amount, rent_frequency, property_id, tenant_id, currency } = lease;
    if (!lease_start_date || !lease_end_date || !rent_amount || rent_amount <= 0) {
      return; // Not enough info to generate transactions
    }

    const startDate = startOfDay(parseISO(lease_start_date));
    const endDate = startOfDay(parseISO(lease_end_date));
    let currentDate = startDate;
    const tenant = tenants.find(t => t.id === tenant_id);

    const monthIncrement = {
      monthly: 1,
      quarterly: 3,
      'bi-annually': 6,
      annually: 12
    }[rent_frequency] || 1;

    const transactionsToCreate = [];

    while (currentDate <= endDate) {
      transactionsToCreate.push({
        property_id,
        tenant_id,
        source_lease_id: lease.id,
        type: 'income',
        category: 'rent_expected',
        description: `Expected Rent for ${tenant?.name || 'Tenant'} - ${format(currentDate, 'MMMM yyyy')}`,
        amount: rent_amount,
        date: format(currentDate, 'yyyy-MM-dd'),
        currency: currency || 'USD',
        status: 'pending',
        created_by_user: currentUser?.email
      });
      currentDate = addMonths(currentDate, monthIncrement);
    }

    if (transactionsToCreate.length > 0) {
      await Transaction.bulkCreate(transactionsToCreate);
      toast({ title: "Success", description: `${transactionsToCreate.length} rent transactions have been generated.` });
    }
  };

  const handleSubmit = async (leaseData, shouldGenerateTransactions) => {
    try {
      let savedLease;
      if (editingLease) {
        savedLease = await Lease.update(editingLease.id, leaseData);
        toast({ title: "Success", description: "Lease updated successfully." });
      } else {
        const dataWithUser = { ...leaseData, created_by_user: currentUser?.email };
        savedLease = await Lease.create(dataWithUser);
        toast({ title: "Success", description: "Lease created successfully." });
      }

      if (shouldGenerateTransactions) {
        await generateRentTransactions(savedLease);
      }

      setEditingLease(null);
      setShowForm(false);
      loadData();
    } catch (error) {
      console.error("Error saving lease:", error);
      toast({ title: "Error", description: "Failed to save lease.", variant: "destructive" });
    }
  };

  const handleEdit = (lease) => {
    setEditingLease(lease);
    setShowForm(true);
  };

  const handleDelete = async (leaseId) => {
    if (window.confirm("Are you sure you want to delete this lease? This will also delete associated expected rent payments.")) {
      try {
        // Delete associated transactions first
        const existingTransactions = await Transaction.filter({ source_lease_id: leaseId });
        for (const tx of existingTransactions) {
          await Transaction.delete(tx.id);
        }

        await Lease.delete(leaseId);
        toast({ title: "Success", description: "Lease and associated transactions deleted." });
        loadData();
      } catch (error) {
        console.error("Error deleting lease:", error);
        toast({ title: "Error", description: "Failed to delete lease.", variant: "destructive" });
      }
    }
  };

  const handleView = (lease) => {
    setViewingLease(lease);
  };

  return (
    <div className="p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Lease Management</h1>
          <Button onClick={() => { setEditingLease(null); setShowForm(true); }}>
            <Plus className="w-5 h-5 mr-2" />
            Create Lease
          </Button>
        </div>

        {showForm && (
          <LeaseForm
            lease={editingLease}
            properties={properties}
            tenants={tenants}
            onSubmit={handleSubmit}
            onCancel={() => { setEditingLease(null); setShowForm(false); }}
          />
        )}

        {isLoading ? (
          <div className="text-center py-12">Loading leases...</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {leases.length === 0 && !showForm && (
              <div className="col-span-full text-center py-12">
                <FileText className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                <h3 className="text-xl font-semibold text-slate-600">No leases found</h3>
                <p className="text-slate-500 mt-2">Click "Create Lease" to get started.</p>
              </div>
            )}
            {leases.map(lease => (
              <LeaseCard
                key={lease.id}
                lease={lease}
                property={properties.find(p => p.id === lease.property_id)}
                tenant={tenants.find(t => t.id === lease.tenant_id)}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onView={handleView}
              />
            ))}
          </div>
        )}
      </div>

      {viewingLease && (
        <LeaseViewModal
          lease={viewingLease}
          property={properties.find(p => p.id === viewingLease.property_id)}
          tenant={tenants.find(t => t.id === viewingLease.tenant_id)}
          onClose={() => setViewingLease(null)}
        />
      )}
    </div>
  );
}
