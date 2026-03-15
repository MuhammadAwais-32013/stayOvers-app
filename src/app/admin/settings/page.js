'use client';

import AdminLayout from '@/components/admin/AdminLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loader2, Shield, Globe, Bell } from 'lucide-react';

export default function AdminSettingsPage() {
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
            <div className="space-y-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
                    <p className="text-gray-500">Manage your admin preferences</p>
                </div>

                {/* Admin Profile */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-gray-900 flex items-center mb-4">
                        <Shield className="h-5 w-5 mr-2 text-emerald-600" /> Admin Profile
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-gray-500 block mb-1">Name</label>
                            <p className="text-gray-900 font-medium">{profile?.name || '—'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 block mb-1">Email</label>
                            <p className="text-gray-900 font-medium">{profile?.email || '—'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 block mb-1">Role</label>
                            <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium">Administrator</span>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500 block mb-1">Status</label>
                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">Active</span>
                        </div>
                    </div>
                </div>

                {/* General Settings */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-gray-900 flex items-center mb-4">
                        <Globe className="h-5 w-5 mr-2 text-emerald-600" /> General Settings
                    </h2>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center py-3 border-b border-gray-100">
                            <div>
                                <p className="font-medium text-gray-900">Site Name</p>
                                <p className="text-sm text-gray-500">The name displayed across the platform</p>
                            </div>
                            <p className="text-gray-700 font-medium">Stayovers</p>
                        </div>
                        <div className="flex justify-between items-center py-3 border-b border-gray-100">
                            <div>
                                <p className="font-medium text-gray-900">Currency</p>
                                <p className="text-sm text-gray-500">Default currency for all transactions</p>
                            </div>
                            <p className="text-gray-700 font-medium">PKR</p>
                        </div>
                        <div className="flex justify-between items-center py-3">
                            <div>
                                <p className="font-medium text-gray-900">Timezone</p>
                                <p className="text-sm text-gray-500">Server timezone for scheduling</p>
                            </div>
                            <p className="text-gray-700 font-medium">Asia/Karachi (PKT)</p>
                        </div>
                    </div>
                </div>

                {/* Notification Preferences */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-gray-900 flex items-center mb-4">
                        <Bell className="h-5 w-5 mr-2 text-emerald-600" /> Notifications
                    </h2>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center py-3 border-b border-gray-100">
                            <div>
                                <p className="font-medium text-gray-900">New Booking Alerts</p>
                                <p className="text-sm text-gray-500">Receive alerts when a new booking is made</p>
                            </div>
                            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Enabled</span>
                        </div>
                        <div className="flex justify-between items-center py-3 border-b border-gray-100">
                            <div>
                                <p className="font-medium text-gray-900">User Registration Alerts</p>
                                <p className="text-sm text-gray-500">Get notified when new users sign up</p>
                            </div>
                            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Enabled</span>
                        </div>
                        <div className="flex justify-between items-center py-3">
                            <div>
                                <p className="font-medium text-gray-900">Review Notifications</p>
                                <p className="text-sm text-gray-500">Alerts when new reviews are posted</p>
                            </div>
                            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Enabled</span>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
