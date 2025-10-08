import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { UserSubscription } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
    Users, 
    DollarSign, 
    Crown, 
    Search,
    Edit,
    Trash2,
    Plus
} from 'lucide-react';

export default function AdminDashboard() {
    const [users, setUsers] = useState([]);
    const [subscriptions, setSubscriptions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterTier, setFilterTier] = useState('all');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            // Load all users (this will only work for super admin)
            const allUsers = await User.list();
            const allSubscriptions = await UserSubscription.list();
            
            setUsers(allUsers);
            setSubscriptions(allSubscriptions);
        } catch (error) {
            console.error('Error loading admin data:', error);
        }
        setIsLoading(false);
    };

    const updateUserSubscription = async (userEmail, subscriptionData) => {
        try {
            const existingSubscriptions = subscriptions.filter(sub => sub.user_email === userEmail);
            
            if (existingSubscriptions.length > 0) {
                // Update existing subscription
                await UserSubscription.update(existingSubscriptions[0].id, subscriptionData);
            } else {
                // Create new subscription
                await UserSubscription.create({
                    user_email: userEmail,
                    ...subscriptionData
                });
            }
            
            loadData(); // Reload data
        } catch (error) {
            console.error('Error updating subscription:', error);
        }
    };

    const getUserSubscription = (userEmail) => {
        return subscriptions.find(sub => sub.user_email === userEmail);
    };

    const filteredUsers = users.filter(user => {
        if (user.email === 'okarim424@gmail.com') return false; // Don't show admin
        
        const matchesSearch = user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             user.email.toLowerCase().includes(searchTerm.toLowerCase());
        
        if (filterTier === 'all') return matchesSearch;
        
        const userSub = getUserSubscription(user.email);
        const userTier = userSub?.subscription_tier || 'none';
        
        return matchesSearch && userTier === filterTier;
    });

    if (isLoading) {
        return (
            <div className="p-6 md:p-8 min-h-screen">
                <div className="max-w-7xl mx-auto">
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
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div>
                    <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
                        Admin Dashboard
                    </h1>
                    <p className="text-slate-600 font-medium">
                        Manage users and subscriptions
                    </p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4">
                                <Users className="w-10 h-10 text-blue-600" />
                                <div>
                                    <p className="text-2xl font-bold">{users.length - 1}</p>
                                    <p className="text-sm text-slate-500">Total Users</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4">
                                <Crown className="w-10 h-10 text-amber-600" />
                                <div>
                                    <p className="text-2xl font-bold">
                                        {subscriptions.filter(s => s.subscription_status === 'active').length}
                                    </p>
                                    <p className="text-sm text-slate-500">Active Subscriptions</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4">
                                <DollarSign className="w-10 h-10 text-green-600" />
                                <div>
                                    <p className="text-2xl font-bold">
                                        ${subscriptions
                                            .filter(s => s.subscription_status === 'active' && s.monthly_price)
                                            .reduce((sum, s) => sum + (s.monthly_price / 100), 0)
                                            .toFixed(0)}
                                    </p>
                                    <p className="text-sm text-slate-500">Monthly Revenue</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4">
                                <Users className="w-10 h-10 text-orange-600" />
                                <div>
                                    <p className="text-2xl font-bold">
                                        {subscriptions.filter(s => s.subscription_status === 'trial').length}
                                    </p>
                                    <p className="text-sm text-slate-500">Free Trials</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <div className="flex gap-4 items-center">
                    <div className="relative flex-1">
                        <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                        <Input
                            placeholder="Search users..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                    <Select value={filterTier} onValueChange={setFilterTier}>
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder="Filter by tier" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Tiers</SelectItem>
                            <SelectItem value="free_trial">Free Trial</SelectItem>
                            <SelectItem value="basic">Basic</SelectItem>
                            <SelectItem value="professional">Professional</SelectItem>
                            <SelectItem value="enterprise">Enterprise</SelectItem>
                            <SelectItem value="none">No Subscription</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Users Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>User Management</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b text-left">
                                        <th className="pb-3 font-medium">User</th>
                                        <th className="pb-3 font-medium">Subscription</th>
                                        <th className="pb-3 font-medium">Status</th>
                                        <th className="pb-3 font-medium">Revenue</th>
                                        <th className="pb-3 font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.map((user) => {
                                        const subscription = getUserSubscription(user.email);
                                        return (
                                            <tr key={user.id} className="border-b">
                                                <td className="py-4">
                                                    <div>
                                                        <p className="font-medium">{user.full_name || 'No name'}</p>
                                                        <p className="text-sm text-slate-500">{user.email}</p>
                                                    </div>
                                                </td>
                                                <td className="py-4">
                                                    <Badge variant={subscription?.subscription_tier === 'enterprise' ? 'default' : 'secondary'}>
                                                        {subscription?.subscription_tier || 'None'}
                                                    </Badge>
                                                </td>
                                                <td className="py-4">
                                                    <Badge 
                                                        variant={
                                                            subscription?.subscription_status === 'active' ? 'default' :
                                                            subscription?.subscription_status === 'trial' ? 'secondary' : 'destructive'
                                                        }
                                                    >
                                                        {subscription?.subscription_status || 'Inactive'}
                                                    </Badge>
                                                </td>
                                                <td className="py-4">
                                                    <p className="font-medium">
                                                        ${subscription?.monthly_price ? (subscription.monthly_price / 100).toFixed(0) : '0'}/mo
                                                    </p>
                                                </td>
                                                <td className="py-4">
                                                    <div className="flex gap-2">
                                                        <Button 
                                                            size="sm" 
                                                            variant="outline"
                                                            onClick={() => updateUserSubscription(user.email, {
                                                                subscription_tier: 'enterprise',
                                                                subscription_status: 'active',
                                                                properties_limit: 999999,
                                                                tenants_limit: 999999,
                                                                has_financial_access: true,
                                                                has_analytics_access: true,
                                                                has_api_access: true,
                                                                monthly_price: 14900,
                                                                is_admin_override: true
                                                            })}
                                                        >
                                                            <Crown className="w-4 h-4 mr-1" />
                                                            Grant Full Access
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}