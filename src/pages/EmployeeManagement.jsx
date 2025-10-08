
import React, { useState, useEffect, useCallback } from 'react';
import { BusinessAccount } from '@/api/entities';
import { EmployeeAccount } from '@/api/entities';
import { Property } from '@/api/entities';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
    Users, 
    Plus, 
    Settings, 
    Mail, 
    Eye, 
    EyeOff, 
    RotateCcw, 
    Building2, 
    Shield,
    UserCheck,
    AlertTriangle,
    CheckCircle2
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { createEmployeeAccount } from '@/api/functions';
import { resetEmployeePassword } from '@/api/functions';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export default function EmployeeManagement() {
    const [currentUser, setCurrentUser] = useState(null);
    const [businessAccount, setBusinessAccount] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [properties, setProperties] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showAddEmployee, setShowAddEmployee] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [showPassword, setShowPassword] = useState({});
    const [isCreatingEmployee, setIsCreatingEmployee] = useState(false); // New state for loading indicator
    const { toast } = useToast();

    const [newEmployee, setNewEmployee] = useState({
        employee_name: '',
        employee_email: '',
        role: 'custom',
        department: '',
        permissions: {
            can_view_all_properties: false,
            can_edit_properties: false,
            can_view_financials: false,
            can_edit_transactions: false,
            can_view_all_tenants: false,
            can_manage_tenants: false,
            can_view_reports: false,
            can_manage_employees: false,
            can_access_analytics: false,
            can_manage_maintenance: false,
            can_view_legal_compliance: false,
            assigned_property_ids: [],
            restricted_financial_view: true
        }
    });

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            setCurrentUser(user);
            const userEmail = user.email;

            // Load business account for current user
            const businessAccounts = await BusinessAccount.filter({ business_owner_email: userEmail });
            let business;
            if (businessAccounts.length > 0) {
                business = businessAccounts[0];
                setBusinessAccount(business);
                
                // Load employees using the business owner email for filtering
                const employeeAccounts = await EmployeeAccount.filter({ business_owner_email: userEmail });
                setEmployees(employeeAccounts);
            } else {
                // Create a business account if none exists
                const newBusinessAccount = await BusinessAccount.create({
                    business_name: `${user.full_name || user.email}'s Business`,
                    business_owner_email: userEmail,
                    business_type: "property_management",
                });
                business = newBusinessAccount;
                setBusinessAccount(newBusinessAccount);
                setEmployees([]); // No employees yet
            }

            // Load properties for assignment
            // This part was not explicitly in the outline's loadData, but it's crucial for property assignment functionality.
            // Keeping it as it was in the original code.
            const propertyData = await Property.filter({ created_by_user: user.email });
            setProperties(propertyData || []);

        } catch (error) {
            console.error("Error loading data:", error);
            toast({
                title: "Error",
                description: "Failed to load employee data.",
                variant: "destructive"
            });
            setEmployees([]);
            setBusinessAccount(null);
            setProperties([]); // Also clear properties on error
        }
        setIsLoading(false);
    }, [toast]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleCreateEmployee = async () => {
        if (!businessAccount || !currentUser) {
            toast({
                title: "Error",
                description: "Business account not found. Please refresh and try again.",
                variant: "destructive"
            });
            return;
        }

        try {
            setIsCreatingEmployee(true);
            const { data } = await createEmployeeAccount({
                employeeData: newEmployee,
                businessAccountId: businessAccount.id,
                businessOwnerEmail: currentUser.email // Pass the owner's email
            });

            if (data.success && data.employee) {
                toast({
                    title: "Employee Created",
                    description: `${newEmployee.employee_name} has been created successfully. Login credentials have been sent to their email.`,
                });
                setShowAddEmployee(false);
                setNewEmployee({
                    employee_name: '',
                    employee_email: '',
                    role: 'custom',
                    department: '',
                    permissions: {
                        can_view_all_properties: false,
                        can_edit_properties: false,
                        can_view_financials: false,
                        can_edit_transactions: false,
                        can_view_all_tenants: false,
                        can_manage_tenants: false,
                        can_view_reports: false,
                        can_manage_employees: false,
                        can_access_analytics: false,
                        can_manage_maintenance: false,
                        can_view_legal_compliance: false,
                        assigned_property_ids: [],
                        restricted_financial_view: true
                    }
                });
                // Force refresh of employee data
                await loadData();
            } else {
                throw new Error(data.error || 'Unknown error occurred');
            }
        } catch (error) {
            console.error("Error creating employee:", error);
            toast({
                title: "Error",
                description: error.response?.data?.error || "Failed to create employee account.",
                variant: "destructive"
            });
        } finally {
            setIsCreatingEmployee(false);
        }
    };

    const handleDeleteEmployee = async (employeeId, employeeName) => {
        if (!confirm(`Are you sure you want to delete employee "${employeeName}"? This action cannot be undone.`)) {
            return;
        }

        try {
            await EmployeeAccount.delete(employeeId);
            setEmployees(prev => prev.filter(emp => emp.id !== employeeId));
            toast({
                title: "Success",
                description: `Employee "${employeeName}" has been deleted`
            });
        } catch (error) {
            console.error('Error deleting employee:', error);
            toast({
                title: "Error",
                description: "Failed to delete employee",
                variant: "destructive"
            });
        }
    };

    const handleResetPassword = async (employeeId) => {
        try {
            const { data } = await resetEmployeePassword({ employeeId });
            
            if (data.success) {
                toast({
                    title: "Success",
                    description: "Password reset and sent to employee via email"
                });
                loadData();
            } else {
                throw new Error(data.error || 'Failed to reset password');
            }
        } catch (error) {
            console.error('Error resetting password:', error);
            toast({
                title: "Error",
                description: error.message || "Failed to reset password",
                variant: "destructive"
            });
        }
    };

    const handleUpdatePermissions = async (employee, newPermissions) => {
        try {
            await EmployeeAccount.update(employee.id, {
                permissions: newPermissions
            });
            toast({
                title: "Success",
                description: "Employee permissions updated"
            });
            loadData();
        } catch (error) {
            console.error('Error updating permissions:', error);
            toast({
                title: "Error",
                description: "Failed to update permissions",
                variant: "destructive"
            });
        }
    };

    const togglePassword = (employeeId) => {
        setShowPassword(prev => ({
            ...prev,
            [employeeId]: !prev[employeeId]
        }));
    };

    if (isLoading) {
        return (
            <div className="p-6 md:p-8 min-h-screen">
                <div className="max-w-6xl mx-auto">
                    <div className="animate-pulse space-y-4">
                        <div className="h-8 bg-slate-200 rounded w-1/3"></div>
                        <div className="h-32 bg-slate-200 rounded"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 md:p-8 min-h-screen">
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
                            Employee Management
                        </h1>
                        <p className="text-slate-600 font-medium">
                            Manage your team and their access permissions
                        </p>
                    </div>
                    <Button onClick={() => setShowAddEmployee(true)} className="bg-gradient-to-r from-blue-600 to-purple-600">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Employee
                    </Button>
                </div>

                {/* Business Account Info */}
                {businessAccount && (
                    <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Building2 className="w-5 h-5 text-blue-600" />
                                Business Account
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid md:grid-cols-3 gap-4">
                                <div>
                                    <Label className="text-sm font-medium text-slate-600">Business Name</Label>
                                    <p className="font-semibold text-slate-800">{businessAccount.business_name}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium text-slate-600">Owner</Label>
                                    <p className="font-semibold text-slate-800">{currentUser?.full_name || currentUser?.email}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium text-slate-600">Total Employees</Label>
                                    <p className="font-semibold text-slate-800">{employees.length}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Employees List */}
                <div className="grid gap-6">
                    {employees.length === 0 ? (
                        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                            <CardContent className="flex flex-col items-center justify-center py-12">
                                <Users className="w-12 h-12 text-slate-400 mb-4" />
                                <h3 className="text-lg font-semibold text-slate-600 mb-2">No Employees Added</h3>
                                <p className="text-slate-500 text-center mb-4">
                                    Start building your team by adding your first employee
                                </p>
                                <Button onClick={() => setShowAddEmployee(true)}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add First Employee
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        employees.map((employee) => (
                            <Card key={employee.id} className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <CardTitle className="flex items-center gap-2">
                                                <UserCheck className="w-5 h-5 text-blue-600" />
                                                {employee.employee_name}
                                            </CardTitle>
                                            <p className="text-slate-600">{employee.employee_email}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge variant={employee.status === 'active' ? 'default' : 'secondary'}>
                                                {employee.status}
                                            </Badge>
                                            <Badge variant="outline">
                                                {employee.role}
                                            </Badge>
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => handleDeleteEmployee(employee.id, employee.employee_name)}
                                            >
                                                Delete
                                            </Button>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {/* Basic Info */}
                                    <div className="grid md:grid-cols-3 gap-4">
                                        <div>
                                            <Label className="text-sm font-medium text-slate-600">Department</Label>
                                            <p className="font-medium text-slate-800">{employee.department || 'Not specified'}</p>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium text-slate-600">Last Login</Label>
                                            <p className="font-medium text-slate-800">
                                                {employee.last_login ? new Date(employee.last_login).toLocaleDateString() : 'Never'}
                                            </p>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium text-slate-600">Current Password</Label>
                                            <div className="flex items-center gap-2">
                                                <Input
                                                    type={showPassword[employee.id] ? "text" : "password"}
                                                    value={employee.employee_password || employee.temporary_password || ''}
                                                    readOnly
                                                    className="font-mono text-sm"
                                                />
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => togglePassword(employee.id)}
                                                >
                                                    {showPassword[employee.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => handleResetPassword(employee.id)}
                                                >
                                                    <RotateCcw className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Permissions */}
                                    <div>
                                        <Label className="text-lg font-semibold text-slate-800 mb-4 block">Access Permissions</Label>
                                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {Object.entries(employee.permissions || {}).map(([key, value]) => {
                                                if (key === 'assigned_property_ids') return null;
                                                return (
                                                    <div key={key} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                                        <Label className="text-sm font-medium">
                                                            {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                        </Label>
                                                        <Switch
                                                            checked={value}
                                                            onCheckedChange={(checked) => {
                                                                const newPermissions = {
                                                                    ...employee.permissions,
                                                                    [key]: checked
                                                                };
                                                                handleUpdatePermissions(employee, newPermissions);
                                                            }}
                                                        />
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Assigned Properties */}
                                    {employee.permissions.assigned_property_ids?.length > 0 && (
                                        <div>
                                            <Label className="text-sm font-medium text-slate-600 mb-2 block">Assigned Properties</Label>
                                            <div className="flex flex-wrap gap-2">
                                                {employee.permissions.assigned_property_ids.map(propId => {
                                                    const property = properties.find(p => p.id === propId);
                                                    return (
                                                        <Badge key={propId} variant="outline">
                                                            {property?.name || 'Unknown Property'}
                                                        </Badge>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {/* Status Indicators */}
                                    <div className="flex items-center gap-4 pt-4 border-t">
                                        {employee.must_change_password && (
                                            <div className="flex items-center gap-2 text-amber-600">
                                                <AlertTriangle className="w-4 h-4" />
                                                <span className="text-sm">Must change password on next login</span>
                                            </div>
                                        )}
                                        {employee.status === 'active' && (
                                            <div className="flex items-center gap-2 text-green-600">
                                                <CheckCircle2 className="w-4 h-4" />
                                                <span className="text-sm">Account active</span>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>

                {/* Add Employee Dialog */}
                <Dialog open={showAddEmployee} onOpenChange={setShowAddEmployee}>
                    <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Add New Employee</DialogTitle>
                            <DialogDescription>
                                Create a new employee account with specific permissions. They will receive login credentials via email.
                            </DialogDescription>
                        </DialogHeader>
                        
                        <div className="space-y-6 py-4">
                            {/* Basic Information */}
                            <div className="space-y-4">
                                <h4 className="font-semibold text-slate-800">Basic Information</h4>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="employee_name">Full Name</Label>
                                        <Input
                                            id="employee_name"
                                            value={newEmployee.employee_name}
                                            onChange={(e) => setNewEmployee({...newEmployee, employee_name: e.target.value})}
                                            placeholder="John Doe"
                                            disabled={isCreatingEmployee}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="employee_email">Email Address</Label>
                                        <Input
                                            id="employee_email"
                                            type="email"
                                            value={newEmployee.employee_email}
                                            onChange={(e) => setNewEmployee({...newEmployee, employee_email: e.target.value})}
                                            placeholder="john@company.com"
                                            disabled={isCreatingEmployee}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="role">Role</Label>
                                        <Select 
                                            value={newEmployee.role} 
                                            onValueChange={(value) => setNewEmployee({...newEmployee, role: value})}
                                            disabled={isCreatingEmployee}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="property_manager">Property Manager</SelectItem>
                                                <SelectItem value="finance_staff">Finance Staff</SelectItem>
                                                <SelectItem value="admin_assistant">Admin Assistant</SelectItem>
                                                <SelectItem value="custom">Custom</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div>
                                        <Label htmlFor="department">Department</Label>
                                        <Input
                                            id="department"
                                            value={newEmployee.department}
                                            onChange={(e) => setNewEmployee({...newEmployee, department: e.target.value})}
                                            placeholder="Property Management"
                                            disabled={isCreatingEmployee}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Permissions */}
                            <div className="space-y-4">
                                <h4 className="font-semibold text-slate-800">Access Permissions</h4>
                                <div className="grid md:grid-cols-2 gap-4">
                                    {Object.entries(newEmployee.permissions).map(([key, value]) => {
                                        if (key === 'assigned_property_ids') return null;
                                        return (
                                            <div key={key} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                                <Label className="text-sm font-medium">
                                                    {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                </Label>
                                                <Switch
                                                    checked={value}
                                                    onCheckedChange={(checked) => {
                                                        setNewEmployee({
                                                            ...newEmployee,
                                                            permissions: {
                                                                ...newEmployee.permissions,
                                                                [key]: checked
                                                            }
                                                        });
                                                    }}
                                                    disabled={isCreatingEmployee}
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <DialogFooter>
                            <Button variant="outline" onClick={() => setShowAddEmployee(false)} disabled={isCreatingEmployee}>
                                Cancel
                            </Button>
                            <Button onClick={handleCreateEmployee} disabled={isCreatingEmployee}>
                                <Mail className="w-4 h-4 mr-2" />
                                {isCreatingEmployee ? 'Creating...' : 'Create & Send Credentials'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
}
