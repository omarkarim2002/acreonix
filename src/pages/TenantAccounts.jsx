import React, { useState, useEffect, useCallback } from 'react';
import { TenantLogin } from '@/api/entities';
import { Tenant } from '@/api/entities';
import { Property } from '@/api/entities';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
    Users, 
    Eye, 
    EyeOff, 
    RotateCcw, 
    UserCheck,
    AlertTriangle,
    CheckCircle2,
    Mail,
    Building2,
    Key,
    Search
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { resetTenantPassword } from '@/api/functions';
import { format } from 'date-fns';

export default function TenantAccounts() {
    const [tenantLogins, setTenantLogins] = useState([]);
    const [tenants, setTenants] = useState([]);
    const [properties, setProperties] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showPasswords, setShowPasswords] = useState({});
    const [searchQuery, setSearchQuery] = useState('');
    const { toast } = useToast();

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            setCurrentUser(user);
            const userEmail = user.email;

            // Load properties first to filter tenants
            const allProperties = await Property.list('-created_date');
            const userProperties = allProperties.filter(p => p.created_by_user === userEmail);
            const userPropertyIds = userProperties.map(p => p.id);
            setProperties(userProperties);

            // Load tenants for user's properties
            const allTenants = await Tenant.list('-created_date');
            const userTenants = allTenants.filter(t => userPropertyIds.includes(t.property_id));
            setTenants(userTenants);

            // Load tenant logins for user's tenants
            const tenantIds = userTenants.map(t => t.id);
            const allTenantLogins = await TenantLogin.list('-created_date');
            const userTenantLogins = allTenantLogins.filter(tl => tenantIds.includes(tl.tenant_id));
            setTenantLogins(userTenantLogins);

        } catch (error) {
            console.error('Error loading tenant accounts:', error);
            toast({
                title: "Error",
                description: "Failed to load tenant accounts",
                variant: "destructive"
            });
        }
        setIsLoading(false);
    }, [toast]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleResetPassword = async (tenantLoginId, tenantName) => {
        if (!confirm(`Are you sure you want to reset the password for ${tenantName}? They will receive new login credentials via email.`)) {
            return;
        }

        try {
            const { data } = await resetTenantPassword({ tenantLoginId });
            
            if (data.success) {
                toast({
                    title: "Success",
                    description: "Password reset and sent to tenant via email"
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

    const togglePasswordVisibility = (loginId) => {
        setShowPasswords(prev => ({
            ...prev,
            [loginId]: !prev[loginId]
        }));
    };

    const getTenantName = (tenantId) => {
        const tenant = tenants.find(t => t.id === tenantId);
        return tenant?.name || 'Unknown Tenant';
    };

    const getPropertyName = (tenantId) => {
        const tenant = tenants.find(t => t.id === tenantId);
        if (!tenant) return 'Unknown Property';
        const property = properties.find(p => p.id === tenant.property_id);
        return property?.name || 'Unknown Property';
    };

    const filteredTenantLogins = tenantLogins.filter(login => {
        const tenant = tenants.find(t => t.id === login.tenant_id);
        const property = tenant ? properties.find(p => p.id === tenant.property_id) : null;
        
        const searchTerm = searchQuery.toLowerCase();
        return !searchQuery || 
            tenant?.name.toLowerCase().includes(searchTerm) ||
            login.email.toLowerCase().includes(searchTerm) ||
            property?.name.toLowerCase().includes(searchTerm);
    });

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
                            Tenant Accounts
                        </h1>
                        <p className="text-slate-600 font-medium">
                            Manage tenant login credentials and portal access
                        </p>
                    </div>
                </div>

                {/* Search */}
                <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                    <CardContent className="pt-6">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                            <Input
                                placeholder="Search by tenant name, email, or property..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Tenant Accounts List */}
                <div className="grid gap-6">
                    {filteredTenantLogins.length === 0 ? (
                        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                            <CardContent className="flex flex-col items-center justify-center py-12">
                                <Users className="w-12 h-12 text-slate-400 mb-4" />
                                <h3 className="text-lg font-semibold text-slate-600 mb-2">
                                    {searchQuery ? 'No matching tenant accounts found' : 'No Tenant Accounts Created'}
                                </h3>
                                <p className="text-slate-500 text-center mb-4">
                                    {searchQuery ? 'Try adjusting your search criteria' : 'Tenant accounts will appear here when you invite tenants from the Tenants page'}
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        filteredTenantLogins.map((login) => {
                            const tenant = tenants.find(t => t.id === login.tenant_id);
                            const property = tenant ? properties.find(p => p.id === tenant.property_id) : null;
                            
                            return (
                                <Card key={login.id} className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                                    <CardHeader>
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <CardTitle className="flex items-center gap-2">
                                                    <UserCheck className="w-5 h-5 text-blue-600" />
                                                    {getTenantName(login.tenant_id)}
                                                </CardTitle>
                                                <div className="flex items-center gap-4 text-sm text-slate-600 mt-1">
                                                    <div className="flex items-center gap-1">
                                                        <Mail className="w-4 h-4" />
                                                        {login.email}
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Building2 className="w-4 h-4" />
                                                        {getPropertyName(login.tenant_id)}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge variant={login.is_active ? 'default' : 'secondary'}>
                                                    {login.is_active ? 'Active' : 'Inactive'}
                                                </Badge>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={() => handleResetPassword(login.id, getTenantName(login.tenant_id))}
                                                >
                                                    Reset Password
                                                </Button>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        {/* Account Details */}
                                        <div className="grid md:grid-cols-3 gap-4">
                                            <div>
                                                <label className="text-sm font-medium text-slate-600">Created Date</label>
                                                <p className="font-medium text-slate-800">
                                                    {login.created_date ? format(new Date(login.created_date), 'MMM d, yyyy') : 'N/A'}
                                                </p>
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium text-slate-600">Last Login</label>
                                                <p className="font-medium text-slate-800">
                                                    {login.last_login ? format(new Date(login.last_login), 'MMM d, yyyy') : 'Never'}
                                                </p>
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium text-slate-600">First Login Completed</label>
                                                <p className={`font-medium ${login.first_login ? 'text-green-600' : 'text-amber-600'}`}>
                                                    {login.first_login ? 'Yes' : 'Pending'}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Current Password */}
                                        <div>
                                            <label className="text-sm font-medium text-slate-600 mb-2 block">Current Password</label>
                                            <div className="flex items-center gap-2">
                                                <Input
                                                    type={showPasswords[login.id] ? "text" : "password"}
                                                    value={login.temporary_password || login.password_hash || ''}
                                                    readOnly
                                                    className="font-mono text-sm"
                                                />
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => togglePasswordVisibility(login.id)}
                                                >
                                                    {showPasswords[login.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => handleResetPassword(login.id, getTenantName(login.tenant_id))}
                                                >
                                                    <RotateCcw className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Status Indicators */}
                                        <div className="flex items-center gap-4 pt-4 border-t">
                                            {!login.first_login && (
                                                <div className="flex items-center gap-2 text-amber-600">
                                                    <AlertTriangle className="w-4 h-4" />
                                                    <span className="text-sm">Tenant hasn't completed first login</span>
                                                </div>
                                            )}
                                            {login.is_active && (
                                                <div className="flex items-center gap-2 text-green-600">
                                                    <CheckCircle2 className="w-4 h-4" />
                                                    <span className="text-sm">Account active</span>
                                                </div>
                                            )}
                                            <div className="flex items-center gap-2 text-blue-600">
                                                <Key className="w-4 h-4" />
                                                <span className="text-sm">Portal access: Maintenance requests only</span>
                                            </div>
                                        </div>

                                        {/* Quick Access Info */}
                                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                            <h4 className="font-semibold text-blue-800 mb-2">Tenant Portal Access</h4>
                                            <p className="text-sm text-blue-700">
                                                This tenant can log in to submit and track maintenance requests. 
                                                They will use their email ({login.email}) and the password shown above.
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}