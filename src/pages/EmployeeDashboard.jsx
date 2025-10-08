import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LogOut, Building2, DollarSign, Users, FileBarChart, Settings } from 'lucide-react';

export default function EmployeeDashboard() {
    const [employee, setEmployee] = useState(null);
    const navigate = useNavigate();

    const handleLogout = useCallback(() => {
        localStorage.removeItem('employeeData');
        navigate('/EmployeeLogin');
    }, [navigate]);

    useEffect(() => {
        const employeeDataString = localStorage.getItem('employeeData');
        if (employeeDataString) {
            try {
                const employeeData = JSON.parse(employeeDataString);
                setEmployee(employeeData);
            } catch (error) {
                console.error("Failed to parse employee data:", error);
                handleLogout();
            }
        } else {
            navigate('/EmployeeLogin');
        }
    }, [navigate, handleLogout]);

    if (!employee) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>Loading...</p>
            </div>
        );
    }

    const { permissions } = employee;

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/2dace294d_EnlargedIconOnly.png" alt="Acreonix Logo" className="w-10 h-10 rounded-lg" />
                        <div>
                            <h1 className="text-xl font-bold text-slate-800">Employee Dashboard</h1>
                            <p className="text-sm text-slate-500">Welcome, {employee.name}</p>
                        </div>
                    </div>
                    <Button variant="outline" onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                    </Button>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    <Card>
                        <CardHeader>
                            <CardTitle>Your Access Permissions</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-slate-600 mb-4">You have access to the following areas based on the permissions set by your administrator.</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {permissions.can_view_all_properties && (
                                    <div className="flex items-center p-4 bg-slate-100 rounded-lg">
                                        <Building2 className="w-5 h-5 mr-3 text-blue-600" />
                                        <span className="font-medium">View Properties</span>
                                    </div>
                                )}
                                {permissions.can_edit_properties && (
                                    <div className="flex items-center p-4 bg-slate-100 rounded-lg">
                                        <Building2 className="w-5 h-5 mr-3 text-green-600" />
                                        <span className="font-medium">Edit Properties</span>
                                    </div>
                                )}
                                {permissions.can_view_financials && (
                                    <div className="flex items-center p-4 bg-slate-100 rounded-lg">
                                        <DollarSign className="w-5 h-5 mr-3 text-blue-600" />
                                        <span className="font-medium">View Financials</span>
                                    </div>
                                )}
                                {permissions.can_edit_transactions && (
                                    <div className="flex items-center p-4 bg-slate-100 rounded-lg">
                                        <DollarSign className="w-5 h-5 mr-3 text-green-600" />
                                        <span className="font-medium">Edit Transactions</span>
                                    </div>
                                )}
                                {permissions.can_view_all_tenants && (
                                    <div className="flex items-center p-4 bg-slate-100 rounded-lg">
                                        <Users className="w-5 h-5 mr-3 text-blue-600" />
                                        <span className="font-medium">View Tenants</span>
                                    </div>
                                )}
                                {permissions.can_manage_tenants && (
                                    <div className="flex items-center p-4 bg-slate-100 rounded-lg">
                                        <Users className="w-5 h-5 mr-3 text-green-600" />
                                        <span className="font-medium">Manage Tenants</span>
                                    </div>
                                )}
                                {permissions.can_view_reports && (
                                    <div className="flex items-center p-4 bg-slate-100 rounded-lg">
                                        <FileBarChart className="w-5 h-5 mr-3 text-blue-600" />
                                        <span className="font-medium">View Reports</span>
                                    </div>
                                )}
                                {permissions.can_manage_employees && (
                                    <div className="flex items-center p-4 bg-slate-100 rounded-lg">
                                        <Settings className="w-5 h-5 mr-3 text-red-600" />
                                        <span className="font-medium">Manage Employees</span>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}