import React from 'react';
import SupabaseUserSync from '../components/admin/SupabaseUserSync';

export default function SupabaseSync() {
    return (
        <div className="p-6 md:p-8 min-h-screen">
            <div className="max-w-4xl mx-auto space-y-8">
                <div>
                    <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
                        Supabase Integration
                    </h1>
                    <p className="text-slate-600 font-medium">
                        Manage user synchronization between Base44 and Supabase
                    </p>
                </div>

                <SupabaseUserSync />
            </div>
        </div>
    );
}