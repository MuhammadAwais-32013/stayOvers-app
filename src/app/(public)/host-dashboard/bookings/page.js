"use client";

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2, Calendar, Clock, CheckCircle, XCircle } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import HostLayout from '@/components/host/HostLayout';
import ProtectedRoute from '@/components/ProtectedRoute';

const BOOKING_STATUS = {
    confirmed: { label: 'Confirmed', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
    pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700', icon: Clock },
    cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: XCircle },
};

export default function HostBookingsPage() {
    const { user } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookings = async () => {
            if (!user?.id) { setLoading(false); return; }
            setLoading(true);
            try {
                const { data, error } = await supabase
                    .from('bookings')
                    .select('*, guest:guest_id(name, email), properties:property_id(title, host_id, location)')
                    .order('created_at', { ascending: false });

                if (error) throw error;

                const hostBookings = (data || []).filter(b => b.properties?.host_id === user.id);
                setBookings(hostBookings);
            } catch (err) {
                console.error('Error fetching bookings:', err);
                toast({ variant: 'destructive', title: 'Error', description: 'Failed to load bookings' });
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
    }, [user]);

    return (
        <ProtectedRoute>
            <HostLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Bookings</h1>
                        <p className="text-slate-500 text-sm mt-1">All reservations for your properties</p>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                        {loading ? (
                            <div className="flex items-center justify-center h-48">
                                <Loader2 className="animate-spin h-8 w-8 text-emerald-600" />
                            </div>
                        ) : bookings.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-50 text-slate-500 font-medium">
                                        <tr>
                                            <th className="px-6 py-4">Guest</th>
                                            <th className="px-6 py-4">Property</th>
                                            <th className="px-6 py-4">Check-in</th>
                                            <th className="px-6 py-4">Check-out</th>
                                            <th className="px-6 py-4">Amount</th>
                                            <th className="px-6 py-4">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {bookings.map(booking => {
                                            const cfg = BOOKING_STATUS[booking.status] || BOOKING_STATUS.pending;
                                            const StatusIcon = cfg.icon;
                                            return (
                                                <tr key={booking.id} className="hover:bg-slate-50 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <p className="font-medium text-slate-900">{booking.guest?.name || 'Guest'}</p>
                                                        <p className="text-xs text-slate-400">{booking.guest?.email || ''}</p>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <p className="font-medium text-slate-900">{booking.properties?.title || '—'}</p>
                                                        <p className="text-xs text-slate-400">{booking.properties?.location || ''}</p>
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-600">{booking.check_in_date}</td>
                                                    <td className="px-6 py-4 text-slate-600">{booking.check_out_date}</td>
                                                    <td className="px-6 py-4 font-semibold text-emerald-600">PKR {Number(booking.total_price || 0).toLocaleString()}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${cfg.color}`}>
                                                            <StatusIcon className="h-3.5 w-3.5" />
                                                            {cfg.label}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                                <Calendar className="h-10 w-10 mb-3 text-slate-300" />
                                <p className="text-sm">No bookings yet.</p>
                            </div>
                        )}
                    </div>
                </div>
            </HostLayout>
        </ProtectedRoute>
    );
}
