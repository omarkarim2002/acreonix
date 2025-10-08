
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Database, Users, RefreshCw, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { supabaseUserSync } from '@/api/functions';

export default function SupabaseUserSync() {
    const [isLoading, setIsLoading] = useState(false);
    const [syncResult, setSyncResult] = useState(null);
    const [currentUserSync, setCurrentUserSync] = useState(null);
    const [bidirectionalSync, setBidirectionalSync] = useState(null);

    const handleSyncCurrentUser = async () => {
        setIsLoading(true);
        setCurrentUserSync(null);
        
        try {
            const { data } = await supabaseUserSync({ action: 'sync-current-user' });
            setCurrentUserSync(data);
        } catch (error) {
            console.error('Error syncing current user:', error);
            setCurrentUserSync({ 
                success: false, 
                error: error.response?.data?.error || error.message 
            });
        }
        
        setIsLoading(false);
    };

    const handleBulkSync = async () => {
        setIsLoading(true);
        setSyncResult(null);
        
        try {
            const { data } = await supabaseUserSync({ action: 'bulk-sync-all-users' });
            setSyncResult(data);
        } catch (error) {
            console.error('Error bulk syncing users:', error);
            setSyncResult({ 
                success: false, 
                error: error.response?.data?.error || error.message 
            });
        }
        
        setIsLoading(false);
    };

    const handleBidirectionalSync = async () => {
        setIsLoading(true);
        setBidirectionalSync(null);
        
        try {
            console.log('Starting automated sync...');
            const { data } = await supabaseUserSync({ action: 'bidirectional-sync' });
            console.log('Automated sync result:', data);
            setBidirectionalSync(data);
        } catch (error) {
            console.error('Error with automated sync:', error);
            setBidirectionalSync({ 
                success: false, 
                error: error.response?.data?.error || error.message,
                details: error.response?.data?.details || 'Unknown error occurred'
            });
        }
        
        setIsLoading(false);
    };

    return (
        <div className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Database className="w-5 h-5 text-blue-600" />
                        Supabase User Synchronization
                    </CardTitle>
                    <p className="text-sm text-slate-600">
                        Sync users between Base44 and your Supabase database.
                    </p>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Automated Sync Section */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                            <RefreshCw className="w-4 h-4" />
                            Automated Sync (Base44 → Supabase)
                        </h3>
                        <p className="text-sm text-slate-600">
                            Syncs new users from Base44 to Supabase. This is the recommended and correct workflow.
                        </p>
                        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                                <CheckCircle className="w-4 h-4 text-green-600" />
                                <span className="font-medium text-green-800">Recommended Flow</span>
                            </div>
                            <p className="text-sm text-green-700">
                                This process ensures that once a user logs into Base44, their account is created or updated in your Supabase database.
                            </p>
                        </div>
                        <Button
                            onClick={handleBidirectionalSync}
                            disabled={isLoading}
                            className="bg-green-600 hover:bg-green-700"
                        >
                            {isLoading ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <RefreshCw className="w-4 h-4 mr-2" />
                            )}
                            Run Sync Now
                        </Button>

                        {bidirectionalSync && (
                            <div className={`p-4 rounded-lg border ${
                                bidirectionalSync.success 
                                    ? 'bg-green-50 border-green-200' 
                                    : 'bg-red-50 border-red-200'
                            }`}>
                                <div className="flex items-center gap-2 mb-2">
                                    {bidirectionalSync.success ? (
                                        <CheckCircle className="w-5 h-5 text-green-600" />
                                    ) : (
                                        <AlertCircle className="w-5 h-5 text-red-600" />
                                    )}
                                    <span className={`font-medium ${
                                        bidirectionalSync.success ? 'text-green-800' : 'text-red-800'
                                    }`}>
                                        {bidirectionalSync.success ? 'Sync Complete!' : 'Sync Failed'}
                                    </span>
                                </div>
                                {bidirectionalSync.success ? (
                                    <div className="space-y-2">
                                        <p className="text-sm text-green-700">{bidirectionalSync.message}</p>
                                        <div className="flex gap-4 flex-wrap">
                                            <Badge className="bg-purple-100 text-purple-800">
                                                Base44 → Supabase: {bidirectionalSync.results.base44ToSupabase.created} created
                                            </Badge>
                                            {bidirectionalSync.results.base44ToSupabase.errors.length > 0 && (
                                                <Badge className="bg-red-100 text-red-800">
                                                    Errors: {bidirectionalSync.results.base44ToSupabase.errors.length}
                                                </Badge>
                                            )}
                                        </div>
                                        {bidirectionalSync.results.base44ToSupabase.errors.length > 0 && (
                                            <details className="mt-3">
                                                <summary className="cursor-pointer text-sm text-red-700 font-medium">
                                                    View Error Details
                                                </summary>
                                                <div className="mt-2 p-3 bg-red-100 rounded text-xs">
                                                    <pre className="whitespace-pre-wrap">
                                                        {JSON.stringify({
                                                            base44ToSupabaseErrors: bidirectionalSync.results.base44ToSupabase.errors
                                                        }, null, 2)}
                                                    </pre>
                                                </div>
                                            </details>
                                        )}
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <p className="text-sm text-red-700">{bidirectionalSync.error}</p>
                                        {bidirectionalSync.details && (
                                            <details className="mt-2">
                                                <summary className="cursor-pointer text-sm text-red-700 font-medium">
                                                    Technical Details
                                                </summary>
                                                <div className="mt-2 p-3 bg-red-100 rounded text-xs">
                                                    <pre className="whitespace-pre-wrap">{bidirectionalSync.details}</pre>
                                                </div>
                                            </details>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <hr className="border-slate-200" />

                    {/* Current User Sync */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            Sync Current User
                        </h3>
                        <p className="text-sm text-slate-600">
                            Sync your current user profile to Supabase
                        </p>
                        <Button
                            onClick={handleSyncCurrentUser}
                            disabled={isLoading}
                            className="bg-blue-600 hover:bg-blue-700"
                        >
                            {isLoading ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <RefreshCw className="w-4 h-4 mr-2" />
                            )}
                            Sync Current User
                        </Button>

                        {currentUserSync && (
                            <div className={`p-4 rounded-lg border ${
                                currentUserSync.success 
                                    ? 'bg-green-50 border-green-200' 
                                    : 'bg-red-50 border-red-200'
                            }`}>
                                <div className="flex items-center gap-2 mb-2">
                                    {currentUserSync.success ? (
                                        <CheckCircle className="w-5 h-5 text-green-600" />
                                    ) : (
                                        <AlertCircle className="w-5 h-5 text-red-600" />
                                    )}
                                    <span className={`font-medium ${
                                        currentUserSync.success ? 'text-green-800' : 'text-red-800'
                                    }`}>
                                        {currentUserSync.success ? 'Success!' : 'Error'}
                                    </span>
                                </div>
                                {currentUserSync.success ? (
                                    <div className="space-y-2">
                                        <p className="text-sm text-green-700">
                                            User {currentUserSync.action} successfully in Supabase
                                        </p>
                                        <Badge className="bg-green-100 text-green-800">
                                            Action: {currentUserSync.action}
                                        </Badge>
                                    </div>
                                ) : (
                                    <p className="text-sm text-red-700">{currentUserSync.error}</p>
                                )}
                            </div>
                        )}
                    </div>

                    <hr className="border-slate-200" />

                    {/* Bulk Sync */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                            <Database className="w-4 h-4" />
                            Bulk Sync All Users (Base44 → Supabase)
                        </h3>
                        <p className="text-sm text-slate-600">
                            Sync all existing Base44 users to your Supabase database
                        </p>
                        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                                <AlertCircle className="w-4 h-4 text-amber-600" />
                                <span className="font-medium text-amber-800">Admin Only</span>
                            </div>
                            <p className="text-sm text-amber-700">
                                This action is only available to super administrators.
                            </p>
                        </div>
                        <Button
                            onClick={handleBulkSync}
                            disabled={isLoading}
                            variant="outline"
                            className="border-slate-300"
                        >
                            {isLoading ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <Database className="w-4 h-4 mr-2" />
                            )}
                            Bulk Sync All Users
                        </Button>

                        {syncResult && (
                            <div className={`p-4 rounded-lg border ${
                                syncResult.success 
                                    ? 'bg-green-50 border-green-200' 
                                    : 'bg-red-50 border-red-200'
                            }`}>
                                <div className="flex items-center gap-2 mb-2">
                                    {syncResult.success ? (
                                        <CheckCircle className="w-5 h-5 text-green-600" />
                                    ) : (
                                        <AlertCircle className="w-5 h-5 text-red-600" />
                                    )}
                                    <span className={`font-medium ${
                                        syncResult.success ? 'text-green-800' : 'text-red-800'
                                    }`}>
                                        {syncResult.success ? 'Bulk Sync Complete!' : 'Bulk Sync Failed'}
                                    </span>
                                </div>
                                {syncResult.success ? (
                                    <div className="space-y-2">
                                        <div className="flex gap-4">
                                            <Badge className="bg-blue-100 text-blue-800">
                                                Total: {syncResult.results.total}
                                            </Badge>
                                            <Badge className="bg-green-100 text-green-800">
                                                Created: {syncResult.results.created}
                                            </Badge>
                                            <Badge className="bg-yellow-100 text-yellow-800">
                                                Updated: {syncResult.results.updated}
                                            </Badge>
                                            {syncResult.results.errors.length > 0 && (
                                                <Badge className="bg-red-100 text-red-800">
                                                    Errors: {syncResult.results.errors.length}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-sm text-red-700">{syncResult.error}</p>
                                )}
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Setup Instructions */}
            <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                    <CardTitle className="text-blue-800">Setup Instructions & Automation</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-blue-700 space-y-4">
                    <div>
                        <p className="font-semibold mb-2">1. Create the users table in your Supabase database:</p>
                        <pre className="bg-blue-100 p-3 rounded text-xs overflow-x-auto">
{`CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255),
  phone VARCHAR(50),
  role VARCHAR(50) DEFAULT 'user',
  timezone VARCHAR(100),
  email_notifications BOOLEAN DEFAULT true,
  weekly_reports BOOLEAN DEFAULT true,
  maintenance_alerts BOOLEAN DEFAULT true,
  base44_user_id VARCHAR(255),
  last_synced TIMESTAMP,
  created_date TIMESTAMP,
  updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_base44_id ON users(base44_user_id);`}
                        </pre>
                    </div>
                    
                    <div>
                        <p className="font-semibold mb-2">2. For automatic syncing, set up a periodic call to:</p>
                        <code className="bg-blue-100 px-2 py-1 rounded">
                            POST https://acreonix-fb75a390.base44.app/functions/supabaseUserSync
                        </code>
                        <br />
                        <code className="bg-blue-100 px-2 py-1 rounded mt-2 inline-block">
                            {"{ \"action\": \"bidirectional-sync\" }"}
                        </code>
                        <p className="mt-2">You can set this up using a cron job, GitHub Actions, or any scheduling service to run every 5-15 minutes.</p>
                    </div>

                    <div>
                        <p className="font-semibold mb-2">3. Website Integration:</p>
                        <p>When users register on your website, save them to the Supabase users table. The bidirectional sync will automatically create corresponding Base44 accounts.</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
