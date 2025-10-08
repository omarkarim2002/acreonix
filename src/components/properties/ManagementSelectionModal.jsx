import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Building, User, AlertTriangle } from "lucide-react";

export default function ManagementSelectionModal({ 
    isOpen, 
    onClose, 
    onConfirm, 
    managers, 
    managementCompanies,
    property 
}) {
    const [managementType, setManagementType] = useState('');
    const [selectedManager, setSelectedManager] = useState('');
    const [selectedCompany, setSelectedCompany] = useState('');

    const handleConfirm = () => {
        const managementData = {
            management_type: managementType,
            manager_id: managementType === 'independent_manager' ? selectedManager : (managementType === 'management_company' ? selectedManager : null),
            management_company_id: managementType === 'management_company' ? selectedCompany : null
        };
        onConfirm(managementData);
        resetForm();
    };

    const resetForm = () => {
        setManagementType('');
        setSelectedManager('');
        setSelectedCompany('');
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const availableManagers = managers.filter(m => 
        managementType === 'independent_manager' ? !m.company_id : 
        managementType === 'management_company' && selectedCompany ? m.company_id === selectedCompany : 
        true
    );

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Building className="w-5 h-5 text-blue-600" />
                        Set Up Property Management
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-blue-600 mt-0.5" />
                            <div>
                                <p className="text-sm font-medium text-blue-800">
                                    Property "{property?.name}" is set as "Managing"
                                </p>
                                <p className="text-xs text-blue-600 mt-1">
                                    Please specify how this property is managed so we can track earnings and responsibilities correctly.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-slate-700 block mb-2">
                                Management Structure
                            </label>
                            <Select value={managementType} onValueChange={setManagementType}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select management type..." />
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

                        {managementType === 'management_company' && (
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-2">
                                    Management Company
                                </label>
                                <Select value={selectedCompany} onValueChange={setSelectedCompany}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select management company..." />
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

                        {managementType && (
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-2">
                                    {managementType === 'independent_manager' ? 'Independent Manager' : 'Assigned Manager'}
                                </label>
                                <Select value={selectedManager} onValueChange={setSelectedManager}>
                                    <SelectTrigger>
                                        <SelectValue placeholder={`Select ${managementType === 'independent_manager' ? 'independent manager' : 'manager from company'}...`} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="assign_later">
                                            <span className="text-slate-500 italic">Assign Manager Later</span>
                                        </SelectItem>
                                        {availableManagers.map(manager => (
                                            <SelectItem key={manager.id} value={manager.id}>
                                                <div className="flex items-center gap-2">
                                                    <User className="w-4 h-4" />
                                                    <span>{manager.name}</span>
                                                    {managementType === 'independent_manager' && !manager.company_id && (
                                                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Independent</span>
                                                    )}
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        {managementType && (
                            <Card className="bg-slate-50">
                                <CardContent className="p-4">
                                    <h4 className="font-medium text-slate-800 mb-2">Summary</h4>
                                    <div className="text-sm text-slate-600 space-y-1">
                                        <p><strong>Property:</strong> {property?.name}</p>
                                        <p><strong>Management Type:</strong> {managementType === 'independent_manager' ? 'Independent Manager' : 'Management Company'}</p>
                                        {managementType === 'management_company' && selectedCompany && (
                                            <p><strong>Company:</strong> {managementCompanies.find(c => c.id === selectedCompany)?.company_name}</p>
                                        )}
                                        {selectedManager && selectedManager !== 'assign_later' && (
                                            <p><strong>Manager:</strong> {availableManagers.find(m => m.id === selectedManager)?.name}</p>
                                        )}
                                        {selectedManager === 'assign_later' && (
                                            <p className="text-amber-600"><strong>Manager:</strong> To be assigned later</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleClose}>
                        Cancel
                    </Button>
                    <Button 
                        onClick={handleConfirm}
                        disabled={!managementType}
                    >
                        Confirm Management Setup
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}