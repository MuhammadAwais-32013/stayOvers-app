'use client';

import ProtectedRoute from '@/components/ProtectedRoute';
import GuestDashboard from '@/components/GuestDashboard';

export default function Dashboard() {
    return (
        <ProtectedRoute>
            <GuestDashboard />
        </ProtectedRoute>
    );
}
