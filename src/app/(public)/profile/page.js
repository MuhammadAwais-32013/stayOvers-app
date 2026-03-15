'use client';

import ProtectedRoute from '@/components/ProtectedRoute';
import ProfileSettings from '@/components/ProfileSettings';
import HostLayout from '@/components/host/HostLayout';
import { useAuth } from '@/contexts/AuthContext';

export default function Profile() {
    const { profile } = useAuth();
    const isHost = profile?.user_type === 'host';

    return (
        <ProtectedRoute>
            {isHost ? (
                <HostLayout>
                    <ProfileSettings />
                </HostLayout>
            ) : (
                <ProfileSettings />
            )}
        </ProtectedRoute>
    );
}
