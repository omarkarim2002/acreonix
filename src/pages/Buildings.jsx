
import React, { useState, useEffect, useCallback } from 'react';
import { Building } from '@/api/entities'; // Retained for Building entity
import { Property } from '@/api/entities';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input'; // Retained for potential future use if search is re-added, though not used in the current outline.
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'; // Retained for potential future use, though not used in the current outline for listing buildings.
import { Plus, Search, X } from 'lucide-react'; // Retained for Plus icon, Search and X are no longer used for search bar.
import { useToast } from "@/components/ui/use-toast";
import BuildingForm from '../components/buildings/BuildingForm';
import BuildingCard from '../components/buildings/BuildingCard';
import BuildingPropertiesModal from '../components/buildings/BuildingPropertiesModal'; // Restored import as per outline
import PropertyAssignmentModal from '../components/buildings/PropertyAssignmentModal';

export default function Buildings() {
  const [buildings, setBuildings] = useState([]);
  const [properties, setProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingBuilding, setEditingBuilding] = useState(null);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [assigningBuilding, setAssigningBuilding] = useState(null);
  const [viewingBuilding, setViewingBuilding] = useState(null); // New state as per outline
  const { toast } = useToast();

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      const userEmail = user.email;

      const [allBuildings, allProperties] = await Promise.all([
        Building.list('-created_date'), // Changed from filter to list, then client-side filter
        Property.list('-created_date') // Changed from filter to list, then client-side filter
      ]);

      const userBuildings = allBuildings.filter(b => b.created_by_user === userEmail);
      const userProperties = allProperties.filter(p => p.created_by_user === userEmail);

      setBuildings(userBuildings);
      setProperties(userProperties);
    } catch (error) {
      console.error("Error loading buildings:", error);
      toast({ title: "Error", description: "Could not load building data.", variant: "destructive" });
    }
    setIsLoading(false);
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (buildingData) => {
    try {
      if (editingBuilding) {
        await Building.update(editingBuilding.id, buildingData);
        toast({ title: "Success", description: "Building updated successfully." });
      } else {
        // Assume buildingData already contains created_by_user or backend handles it.
        await Building.create(buildingData);
        toast({ title: "Success", description: "Building created successfully." });
      }
      setShowForm(false);
      setEditingBuilding(null);
      await loadData();
    } catch (error) {
      console.error("Error saving building:", error);
      toast({
        title: "Error",
        description: "Failed to save building.",
        variant: "destructive"
      });
    }
  };

  const handleEdit = (building) => {
    setEditingBuilding(building);
    setShowForm(true);
  };

  const handleDelete = async (building) => {
    if (!confirm("Are you sure you want to delete this building? This action cannot be undone.")) return;

    try {
      // The previous check for associated properties is removed as per outline.
      await Building.delete(building.id);
      toast({ title: "Success", description: "Building deleted successfully." });
      await loadData();
    } catch (error) {
      console.error("Error deleting building:", error);
      toast({
        title: "Error",
        description: "Failed to delete building.",
        variant: "destructive"
      });
    }
  };

  const handleAssignProperties = (building) => {
    setAssigningBuilding(building);
    setShowAssignmentModal(true);
  };

  const handleViewBuilding = (building) => { // New function as per outline
    setViewingBuilding(building);
  };

  const handlePropertyAssignment = async (assignmentData) => {
    try {
      const { building_id, property_ids, action } = assignmentData;

      // Update each selected property
      const updatePromises = property_ids.map(propertyId => {
        const updateData = action === 'assign'
          ? { building_id: building_id }
          : { building_id: null };
        return Property.update(propertyId, updateData);
      });

      await Promise.all(updatePromises);

      const actionText = action === 'assign' ? 'assigned to' : 'removed from';
      toast({
        title: "Success",
        description: `${property_ids.length} properties ${actionText} building successfully.`
      });

      setShowAssignmentModal(false);
      setAssigningBuilding(null);
      await loadData(); // Refresh data
    } catch (error) {
      console.error("Error updating property assignments:", error);
      toast({
        title: "Error",
        description: "Failed to update property assignments.",
        variant: "destructive"
      });
    }
  };

  const getBuildingProperties = (buildingId) => {
    return properties.filter(p => p.building_id === buildingId);
  };

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-slate-200 rounded w-1/3"></div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 bg-slate-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {!showForm && (
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
                Buildings
              </h1>
              <p className="text-slate-600 font-medium">
                Manage your building portfolio and property assignments
              </p>
            </div>
            <Button
              onClick={() => { setEditingBuilding(null); setShowForm(true); }}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-lg"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Building
            </Button>
          </div>
        )}

        {showForm ? (
          <BuildingForm
            building={editingBuilding}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingBuilding(null);
            }}
          />
        ) : (
          <div>
            {buildings.length === 0 ? (
              <div className="text-center py-12">
                {/* BuildingIcon is not imported, so removing the actual icon to prevent errors */}
                <div className="w-16 h-16 mx-auto text-slate-300 mb-4 flex items-center justify-center">
                    {/* Placeholder for icon if needed: <Building className="w-full h-full" /> */}
                </div>
                <h3 className="text-lg font-semibold text-slate-600 mb-2">No buildings yet</h3>
                <p className="text-slate-500 mb-6">Create your first building to start organizing your properties</p>
                <Button onClick={() => { setEditingBuilding(null); setShowForm(true); }}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Building
                </Button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {buildings.map((building) => (
                  <BuildingCard
                    key={building.id}
                    building={building}
                    // Property count replaced by passing filtered properties directly
                    properties={getBuildingProperties(building.id)}
                    onEdit={handleEdit}
                    onDelete={handleDelete} // Passes entire building object now
                    onAssignProperties={handleAssignProperties} // New prop
                    onView={handleViewBuilding} // New prop as per outline
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {showAssignmentModal && assigningBuilding && (
          <PropertyAssignmentModal
            isOpen={showAssignmentModal}
            building={assigningBuilding}
            properties={properties} // All user's properties
            onSubmit={handlePropertyAssignment}
            onClose={() => {
              setShowAssignmentModal(false);
              setAssigningBuilding(null);
            }}
          />
        )}

        {viewingBuilding && ( // Conditional rendering for BuildingPropertiesModal
          <BuildingPropertiesModal
            isOpen={!!viewingBuilding} // isOpen prop is typically boolean
            building={viewingBuilding}
            properties={getBuildingProperties(viewingBuilding.id)}
            onClose={() => setViewingBuilding(null)}
          />
        )}
      </div>
    </div>
  );
}
