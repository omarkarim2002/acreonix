
import React, { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Building, Phone, Mail, MapPin, DollarSign, Calendar, FileText } from "lucide-react";
import { formatCurrency } from "@/components/utils/currency";
import { format } from "date-fns";

export default function PropertyManagerViewModal({ 
    isOpen, 
    onClose, 
    manager, 
    managementCompany,
    managedProperties = [],
    transactions = [],
    managementFees = [] 
}) {
    const [earnings, setEarnings] = useState({
        totalEarnings: 0,
        monthlyAverage: 0,
        thisMonth: 0
    });

    const calculateEarnings = useCallback(() => {
        const now = new Date();
        const thisMonth = now.getMonth();
        const thisYear = now.getFullYear();

        // Calculate management fee earnings
        let totalEarnings = 0;
        let thisMonthEarnings = 0;

        const managementTransactions = transactions.filter(t => 
            t.type === 'income' && 
            t.category === 'management_income' && 
            t.status === 'completed' &&
            managedProperties.some(p => p.id === t.property_id)
        );

        managementTransactions.forEach(transaction => {
            const transactionDate = new Date(transaction.date);
            totalEarnings += transaction.amount || 0;
            
            if (transactionDate.getMonth() === thisMonth && transactionDate.getFullYear() === thisYear) {
                thisMonthEarnings += transaction.amount || 0;
            }
        });

        // Determine the number of months the manager has been active
        // This is a simplified assumption. A more accurate calculation might involve manager's start date
        // or the date of the first relevant transaction. For now, we'll use a fixed number or derived from transaction dates.
        let firstTransactionDate = null;
        if (managementTransactions.length > 0) {
            const sortedTransactions = [...managementTransactions].sort((a, b) => new Date(a.date) - new Date(b.date));
            firstTransactionDate = new Date(sortedTransactions[0].date);
        }

        let monthsActive = 1; // Default to 1 to avoid division by zero if no transactions
        if (firstTransactionDate) {
            const diffYears = now.getFullYear() - firstTransactionDate.getFullYear();
            const diffMonths = now.getMonth() - firstTransactionDate.getMonth();
            monthsActive = (diffYears * 12) + diffMonths + 1; // +1 to include the current month
            if (monthsActive <= 0) monthsActive = 1; // Ensure at least 1 month
        }
        
        const monthlyAverage = totalEarnings / monthsActive;

        setEarnings({
            totalEarnings,
            monthlyAverage,
            thisMonth: thisMonthEarnings
        });
    }, [transactions, managedProperties]);

    useEffect(() => {
        if (transactions && managementFees && manager) { // Re-evaluate if any of these props change
            calculateEarnings();
        }
    }, [transactions, managementFees, manager, calculateEarnings]); // Added `calculateEarnings` to dependencies

    if (!manager) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <User className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <span>{manager.name}</span>
                            {managementCompany && (
                                <p className="text-sm font-normal text-slate-500 mt-1">
                                    {managementCompany.company_name}
                                </p>
                            )}
                        </div>
                    </DialogTitle>
                </DialogHeader>

                <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="properties">Properties</TabsTrigger>
                        <TabsTrigger value="earnings">Earnings</TabsTrigger>
                        <TabsTrigger value="details">Details</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-slate-600">Properties Managed</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-slate-900">{managedProperties.length}</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-slate-600">Total Earnings</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-green-600">
                                        {formatCurrency(earnings.totalEarnings, 'USD')}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-slate-600">This Month</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-blue-600">
                                        {formatCurrency(earnings.thisMonth, 'USD')}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="w-5 h-5" />
                                    Contact Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {manager.email && (
                                        <div className="flex items-center gap-3">
                                            <Mail className="w-4 h-4 text-slate-500" />
                                            <div>
                                                <p className="text-sm text-slate-600">Email</p>
                                                <p className="font-medium">{manager.email}</p>
                                            </div>
                                        </div>
                                    )}
                                    {manager.phone && (
                                        <div className="flex items-center gap-3">
                                            <Phone className="w-4 h-4 text-slate-500" />
                                            <div>
                                                <p className="text-sm text-slate-600">Phone</p>
                                                <p className="font-medium">{manager.phone}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                
                                {managementCompany && (
                                    <div className="flex items-center gap-3">
                                        <Building className="w-4 h-4 text-slate-500" />
                                        <div>
                                            <p className="text-sm text-slate-600">Management Company</p>
                                            <p className="font-medium">{managementCompany.company_name}</p>
                                            {managementCompany.contact_email && (
                                                <p className="text-sm text-slate-500">{managementCompany.contact_email}</p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="properties" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Managed Properties ({managedProperties.length})</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {managedProperties.length > 0 ? (
                                    <div className="space-y-3">
                                        {managedProperties.map(property => (
                                            <div key={property.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                                                <div>
                                                    <h4 className="font-medium text-slate-900">{property.name}</h4>
                                                    <p className="text-sm text-slate-600">{property.address}</p>
                                                    <div className="flex gap-2 mt-1">
                                                        <Badge variant="outline" className={`text-xs ${
                                                            property.status === 'occupied' ? 'bg-green-100 text-green-800' :
                                                            property.status === 'vacant' ? 'bg-amber-100 text-amber-800' :
                                                            'bg-red-100 text-red-800'
                                                        }`}>
                                                            {property.status}
                                                        </Badge>
                                                        <Badge variant="outline" className="text-xs">
                                                            {property.property_type}
                                                        </Badge>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-medium text-green-600">
                                                        {formatCurrency(property.annual_rent || 0, property.currency || 'USD')}
                                                    </p>
                                                    <p className="text-xs text-slate-500">annual rent</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-slate-500">
                                        <Building className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                                        <p>No properties currently managed</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="earnings" className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <DollarSign className="w-5 h-5 text-green-600" />
                                        Earnings Summary
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                                        <span className="text-green-800 font-medium">Total Earnings</span>
                                        <span className="text-green-900 font-bold">
                                            {formatCurrency(earnings.totalEarnings, 'USD')}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                                        <span className="text-blue-800 font-medium">Monthly Average</span>
                                        <span className="text-blue-900 font-bold">
                                            {formatCurrency(earnings.monthlyAverage, 'USD')}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                                        <span className="text-purple-800 font-medium">This Month</span>
                                        <span className="text-purple-900 font-bold">
                                            {formatCurrency(earnings.thisMonth, 'USD')}
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Fee Structure</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {managementFees.length > 0 ? (
                                        <div className="space-y-3">
                                            {managementFees.map(fee => {
                                                const property = managedProperties.find(p => p.id === fee.property_id);
                                                return (
                                                    <div key={fee.id} className="p-3 bg-slate-50 rounded-lg">
                                                        <p className="font-medium">{property?.name || 'Unknown Property'}</p>
                                                        <p className="text-sm text-slate-600">
                                                            {fee.fee_type === 'percentage' 
                                                                ? `${fee.fee_percentage}% of rent`
                                                                : `Fixed ${formatCurrency(fee.fixed_amount || 0, 'USD')}/month`}
                                                        </p>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <p className="text-slate-500 text-center py-4">No fee structures defined</p>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="details" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="w-5 h-5" />
                                    Additional Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {manager.position && (
                                        <div>
                                            <p className="text-sm text-slate-600">Position</p>
                                            <p className="font-medium">{manager.position}</p>
                                        </div>
                                    )}
                                    {manager.license_number && (
                                        <div>
                                            <p className="text-sm text-slate-600">License Number</p>
                                            <p className="font-medium">{manager.license_number}</p>
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-sm text-slate-600">Status</p>
                                        <Badge className={manager.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                                            {manager.is_active ? 'Active' : 'Inactive'}
                                        </Badge>
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-600">Created</p>
                                        <p className="font-medium">{format(new Date(manager.created_date), 'MMM d, yyyy')}</p>
                                    </div>
                                </div>
                                
                                {manager.notes && (
                                    <div>
                                        <p className="text-sm text-slate-600 mb-2">Notes</p>
                                        <p className="text-slate-800 bg-slate-50 p-3 rounded-lg">{manager.notes}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

                <DialogFooter>
                    <Button onClick={onClose}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
