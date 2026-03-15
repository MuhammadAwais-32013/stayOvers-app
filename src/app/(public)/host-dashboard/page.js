'use client';

import ProtectedRoute from '@/components/ProtectedRoute';
import HostDashboard from '@/components/HostDashboard';

export default function HostDashboardPage() {
    return (
        <ProtectedRoute>
            <HostDashboard />
        </ProtectedRoute>
    );
}
