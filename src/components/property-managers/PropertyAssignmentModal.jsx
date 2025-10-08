import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building, User, ArrowRight, AlertCircle } from "lucide-react";
import { formatCurrency } from "@/components/utils/currency";

export default function PropertyAssignmentModal({ 
    isOpen, 
    onClose, 
    onSave, 
    properties, 
    managers, 
    managementCompanies, 
    currentAssignments 
}) {
    const [assignments, setAssignments] = useState({});

    useEffect(() => {
        if (isOpen && properties) {
            const initialAssignments = {};
            properties.forEach(property => {
                initialAssignments[property.id] = {
                    management_type: property.management_type || '',
                    manager_id: property.manager_id || '',
                    management_company_id: property.management_company_id || ''
                };
            });
            setAssignments(initialAssignments);
        }
    }, [isOpen, properties]);

    const handleAssignmentChange = (propertyId, field, value) => {
        setAssignments(prev => ({
            ...prev,
            [propertyId]: {
                ...prev[propertyId],
                [field]: value,
                // Reset dependent fields when management type changes
                ...(field === 'management_type' && {
                    manager_id: '',
                    management_company_id: value === 'management_company' ? prev[propertyId]?.management_company_id || '' : ''
                }),
                // Reset manager when company changes
                ...(field === 'management_company_id' && {
                    manager_id: ''
                })
            }
        }));
    };

    const getAvailableManagers = (propertyId) => {
        const assignment = assignments[propertyId];
        if (!assignment) return managers;

        if (assignment.management_type === 'independent_manager') {
            return managers.filter(m => !m.company_id);
        } else if (assignment.management_type === 'management_company' && assignment.management_company_id) {
            return managers.filter(m => m.company_id === assignment.management_company_id);
        }
        return managers;
    };

    const getChangedAssignments = () => {
        const changes = [];
        Object.entries(assignments).forEach(([propertyId, assignment]) => {
            const property = properties.find(p => p.id === propertyId);
            if (property && (
                property.management_type !== assignment.management_type ||
                property.manager_id !== assignment.manager_id ||
                property.management_company_id !== assignment.management_company_id
            )) {
                changes.push({
                    propertyId,
                    propertyName: property.name,
                    oldAssignment: {
                        management_type: property.management_type,
                        manager_id: property.manager_id,
                        management_company_id: property.management_company_id
                    },
                    newAssignment: assignment
                });
            }
        });
        return changes;
    };

    const handleSave = () => {
        const changes = getChangedAssignments();
        onSave(assignments, changes);
    };

    const managedProperties = properties.filter(p => p.ownership_type === 'managing');

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-6xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Building className="w-5 h-5 text-blue-600" />
                        Manage Property Assignments
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6">
                    {managedProperties.length === 0 ? (
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center py-12">
                                <Building className="w-12 h-12 text-slate-400 mb-4" />
                                <h3 className="text-lg font-semibold text-slate-600 mb-2">No Managed Properties</h3>
                                <p className="text-slate-500 text-center">
                                    You need to have properties set as "Managing" to assign them to managers.
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-4">
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium text-blue-800">
                                            Property Management Assignments
                                        </p>
                                        <p className="text-xs text-blue-600 mt-1">
                                            Assign your managed properties to individual managers or management companies. 
                                            Changes made here will automatically sync with the Properties page.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {managedProperties.map(property => {
                                const assignment = assignments[property.id] || {};
                                const availableManagers = getAvailableManagers(property.id);
                                
                                return (
                                    <Card key={property.id} className="border-l-4 border-l-blue-500">
                                        <CardHeader className="pb-3">
                                            <CardTitle className="flex items-center justify-between">
                                                <div>
                                                    <span className="text-lg">{property.name}</span>
                                                    <p className="text-sm font-normal text-slate-600 mt-1">{property.address}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-medium text-green-600">
                                                        {formatCurrency(property.annual_rent || 0, property.currency || 'USD')}
                                                    </p>
                                                    <p className="text-xs text-slate-500">annual rent</p>
                                                </div>
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <div>
                                                    <label className="text-sm font-medium text-slate-700 block mb-2">
                                                        Management Type
                                                    </label>
                                                    <Select 
                                                        value={assignment.management_type || ''} 
                                                        onValueChange={(value) => handleAssignmentChange(property.id, 'management_type', value)}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select type..." />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="independent_manager">
                                                                <div className="flex items-center gap-2">
                                                                    <User className="w-4 h-4" />
                                                                    Independent Manager
                                                                </div>
                                                            </SelectItem>
                                                            <SelectItem value="management_company">
                                                                <div className="flex items-center gap-2">
                                                                    <Building className="w-4 h-4" />
                                                                    Management Company
                                                                </div>
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                {assignment.management_type === 'management_company' && (
                                                    <div>
                                                        <label className="text-sm font-medium text-slate-700 block mb-2">
                                                            Management Company
                                                        </label>
                                                        <Select 
                                                            value={assignment.management_company_id || ''} 
                                                            onValueChange={(value) => handleAssignmentChange(property.id, 'management_company_id', value)}
                                                        >
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select company..." />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {managementCompanies.map(company => (
                                                                    <SelectItem key={company.id} value={company.id}>
                                                                        {company.company_name}
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                )}

                                                <div>
                                                    <label className="text-sm font-medium text-slate-700 block mb-2">
                                                        {assignment.management_type === 'independent_manager' ? 'Independent Manager' : 'Assigned Manager'}
                                                    </label>
                                                    <Select 
                                                        value={assignment.manager_id || ''} 
                                                        onValueChange={(value) => handleAssignmentChange(property.id, 'manager_id', value)}
                                                        disabled={!assignment.management_type}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select manager..." />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value={null}>
                                                                <span className="text-slate-500 italic">No manager assigned</span>
                                                            </SelectItem>
                                                            {availableManagers.map(manager => (
                                                                <SelectItem key={manager.id} value={manager.id}>
                                                                    <div className="flex items-center gap-2">
                                                                        <User className="w-4 h-4" />
                                                                        <span>{manager.name}</span>
                                                                        {!manager.company_id && assignment.management_type === 'independent_manager' && (
                                                                            <Badge variant="outline" className="text-xs bg-green-100 text-green-800">
                                                                                Independent
                                                                            </Badge>
                                                                        )}
                                                                    </div>
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>

                                            {/* Current Assignment Summary */}
                                            <div className="bg-slate-50 rounded-lg p-3">
                                                <h4 className="text-sm font-medium text-slate-700 mb-2">Current Assignment</h4>
                                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                                    {assignment.management_type ? (
                                                        <>
                                                            <span className="capitalize">{assignment.management_type?.replace('_', ' ')}</span>
                                                            {assignment.management_company_id && (
                                                                <>
                                                                    <ArrowRight className="w-3 h-3" />
                                                                    <span>{managementCompanies.find(c => c.id === assignment.management_company_id)?.company_name}</span>
                                                                </>
                                                            )}
                                                            {assignment.manager_id && (
                                                                <>
                                                                    <ArrowRight className="w-3 h-3" />
                                                                    <span>{availableManagers.find(m => m.id === assignment.manager_id)?.name}</span>
                                                                </>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <span className="text-slate-500 italic">Not assigned</span>
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave}>
                        Save Assignments
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}