'use client';

import AdminLayout from '@/components/admin/AdminLayout';
import BookingManagement from '@/components/admin/BookingManagement';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

export default function AdminBookingsPage() {
    const { profile, isAuthenticated, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && profile !== null) {
            if (!isAuthenticated) router.push('/login');
            else if (!profile?.is_admin) router.push('/');
        }
    }, [isAuthenticated, loading, profile, router]);

    if (loading || !isAuthenticated || !profile?.is_admin) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
            </div>
        );
    }

    return (
        <AdminLayout>
            <BookingManagement />
        </AdminLayout>
    );
}
