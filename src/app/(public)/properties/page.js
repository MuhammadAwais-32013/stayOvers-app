"use client";

import React, { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import HostDashboard from '@/components/HostDashboard';

const PropertiesPage = () => {
    const { user, profile, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading) {
            if (!user) {
                router.push('/login');
            } else if (profile?.user_type !== 'host') {
                router.push('/');
            }
        }
    }, [user, profile, loading, router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
            </div>
        );
    }

    if (!user || profile?.user_type !== 'host') {
        return null;
    }

    // For now, since HostDashboard lists properties, we can reuse it or create a dedicated list view.
    // Given the requirement "List A Property" goes here, let's render the dashboard which has the "Add New Property" button
    // Or we can create a dedicated list page. 
    // The user's flow "List A Property" -> /properties suggests this might be the management page.
    // Let's redirect to host dashboard for now as it contains the property list, 
    // OR render the HostDashboard component here if they are synonymous in this app's current design.
    // But since /host-dashboard exists, /properties should probably be a dedicated list.
    // For simplicity to fix the 404, I'll redirect to host-dashboard for now, 
    // or better, just render the HostDashboard component to verify access.

    return <HostDashboard />;
};

export default PropertiesPage;
