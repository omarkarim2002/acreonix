
import React, { useState, useEffect } from "react";
import { Vendor } from "@/api/entities";
import { User } from "@/api/entities";
import { MaintenanceRequest } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Wrench } from "lucide-react";
import { AnimatePresence } from "framer-motion";

import VendorForm from "../components/vendors/VendorForm";
import VendorCard from "../components/vendors/VendorCard";

export default function Vendors() {
  const [vendors, setVendors] = useState([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [searchQuery, setSearchQuery] = useState(""); // Renamed from searchTerm
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => { // Renamed from loadVendors
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const userEmail = user?.email; // Use optional chaining for safety

      // Only attempt to load data if user email is available
      if (userEmail) {
        const [vendorsData, requestsData] = await Promise.all([
          Vendor.filter({ created_by_user: userEmail }, '-created_date'),
          MaintenanceRequest.filter({ created_by_user: userEmail })
        ]);

        setVendors(vendorsData || []);
        setMaintenanceRequests(requestsData || []);
      } else {
        // If no user email, clear data and log warning
        console.warn("No user email found, displaying no user-specific data.");
        setVendors([]);
        setMaintenanceRequests([]);
      }
    } catch (error) {
      console.error("Error loading data:", error);
      setVendors([]);
      setMaintenanceRequests([]);
    }
    setIsLoading(false);
  };

  const handleSubmit = async (vendorData) => {
    try {
      const dataWithUser = { ...vendorData, created_by_user: currentUser?.email };

      if (editingVendor) {
        await Vendor.update(editingVendor.id, dataWithUser);
      } else {
        await Vendor.create(dataWithUser);
      }
      setShowForm(false);
      setEditingVendor(null);
      loadData(); // Call loadData instead of loadVendors
    } catch (error) {
      console.error("Error saving vendor:", error);
    }
  };

  const handleEdit = (vendor) => {
    setEditingVendor(vendor);
    setShowForm(true);
  };

  const handleDelete = async (vendorId) => {
    if (window.confirm("Are you sure you want to delete this vendor?")) {
      try {
        await Vendor.delete(vendorId);
        loadData(); // Call loadData instead of loadVendors
      } catch (error) {
        console.error("Error deleting vendor:", error);
      }
    }
  };

  const filteredVendors = vendors.filter(vendor =>
    vendor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vendor.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vendor.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vendor.specialties?.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">Vendor Management</h1>
            <p className="text-slate-600 font-medium">Manage your network of service providers and contractors</p>
          </div>
          <Button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600 shadow-lg">
            <Plus className="w-5 h-5 mr-2" /> Add Vendor
          </Button>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
          <Input placeholder="Search vendors by name, company, or specialty..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 bg-white border-slate-200" />
        </div>

        <AnimatePresence>
          {showForm && (
            <VendorForm
              vendor={editingVendor}
              onSubmit={handleSubmit}
              onCancel={() => { setShowForm(false); setEditingVendor(null); }}
            />
          )}
        </AnimatePresence>

        <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredVendors.map((vendor) => (
              <VendorCard key={vendor.id} vendor={vendor} onEdit={handleEdit} onDelete={handleDelete} isLoading={isLoading} />
            ))}
          </AnimatePresence>
        </div>

        {filteredVendors.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <Wrench className="w-16 h-16 mx-auto mb-4 text-slate-300" /> {/* Changed from Users to Wrench */}
            <h3 className="text-xl font-semibold text-slate-600 mb-2">{searchQuery ? 'No vendors found' : 'No vendors yet'}</h3>
            <p className="text-slate-500 mb-6">{searchQuery ? 'Try adjusting your search terms' : 'Add your first vendor to get started'}</p>
            {!searchQuery && (
              <Button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600">
                <Plus className="w-5 h-5 mr-2" /> Add Vendor
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
