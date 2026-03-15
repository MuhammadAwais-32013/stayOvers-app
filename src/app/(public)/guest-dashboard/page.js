'use client';

import GuestDashboard from '@/components/GuestDashboard';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function GuestDashboardPage() {
    return (
        <ProtectedRoute>
            <GuestDashboard />
        </ProtectedRoute>
    );
}
