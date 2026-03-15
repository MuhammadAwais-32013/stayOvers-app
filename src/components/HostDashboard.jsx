"use client";

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { motion } from 'framer-motion';
import { Plus, Home, DollarSign, Calendar, BarChart2, Loader2, Trash2, Clock, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import Link from 'next/link';
import HostLayout from '@/components/host/HostLayout';

const STATUS_CONFIG = {
  pending: { label: 'Pending Approval', color: 'bg-amber-100 text-amber-700', icon: Clock },
  approved: { label: 'Approved', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700', icon: XCircle },
};

const HostDashboard = () => {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ earnings: 0, totalBookings: 0 });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      if (!user?.id) { setLoading(false); return; }

      try {
        const { data: propertiesData, error: propError } = await supabase
          .from('properties')
          .select('*')
          .eq('host_id', user.id)
          .order('created_at', { ascending: false });

        if (propError) throw propError;
        setProperties(propertiesData || []);

        const { data: bookingsData, error: bookError } = await supabase
          .from('bookings')
          .select('*, guest:guest_id(name, email), properties:property_id(title, host_id)')
          .order('created_at', { ascending: false });

        if (bookError) throw bookError;

        const hostBookings = (bookingsData || []).filter(b => b.properties?.host_id === user.id);
        setBookings(hostBookings);

        const totalEarnings = hostBookings
          .filter(b => b.status !== 'cancelled')
          .reduce((sum, b) => sum + Number(b.total_price || 0), 0);

        setStats({ earnings: totalEarnings, totalBookings: hostBookings.length });
      } catch (error) {
        console.error('Error fetching host dashboard:', error);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to load dashboard' });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const deleteProperty = async (propertyId) => {
    if (!window.confirm('Are you sure you want to delete this property?')) return;
    try {
      const { error } = await supabase.from('properties').delete().eq('id', propertyId);
      if (error) throw error;
      setProperties(properties.filter(p => p.id !== propertyId));
      toast({ title: 'Property Deleted' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  if (loading) {
    return (
      <HostLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="animate-spin h-8 w-8 text-emerald-600" />
        </div>
      </HostLayout>
    );
  }

  const pendingCount = properties.filter(p => p.status === 'pending').length;
  const approvedCount = properties.filter(p => p.status === 'approved').length;

  return (
    <HostLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Host Dashboard</h1>
            <p className="text-slate-500 text-sm mt-1">Manage your listings and reservations</p>
          </div>
          <Link href="/manage-property/new">
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer">
              <Plus className="h-4 w-4 mr-2" />
              Add New Property
            </Button>
          </Link>
        </div>

        {/* Pending approval banner */}
        {pendingCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-5 py-4"
          >
            <Clock className="h-5 w-5 text-amber-600 shrink-0" />
            <p className="text-amber-800 text-sm font-medium">
              You have <strong>{pendingCount}</strong> propert{pendingCount > 1 ? 'ies' : 'y'} waiting for admin approval. They will appear publicly once approved.
            </p>
          </motion.div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { label: 'Total Earnings', value: `PKR ${stats.earnings.toLocaleString()}`, icon: DollarSign, color: 'bg-emerald-100 text-emerald-600' },
            { label: 'Total Bookings', value: stats.totalBookings, icon: Calendar, color: 'bg-blue-100 text-blue-600' },
            { label: 'Listed Properties', value: properties.length, icon: Home, color: 'bg-purple-100 text-purple-600' },
            { label: 'Approved', value: approvedCount, icon: CheckCircle, color: 'bg-green-100 text-green-600' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="bg-white p-5 rounded-xl shadow-sm border border-slate-100"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-1">{stat.label}</p>
                  <p className="text-xl font-bold text-slate-900">{stat.value}</p>
                </div>
                <div className={`p-2 rounded-lg ${stat.color}`}>
                  <stat.icon className="h-4 w-4" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Properties Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Your Properties</h2>
            <span className="text-xs text-slate-400">{properties.length} total</span>
          </div>

          {properties.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {properties.map(property => {
                const images = property.images;
                const imgSrc = Array.isArray(images) && images.length > 0
                  ? (images[0]?.url || images[0])
                  : 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=200';
                const statusCfg = STATUS_CONFIG[property.status] || STATUS_CONFIG.pending;
                const StatusIcon = statusCfg.icon;
                return (
                  <div key={property.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 hover:bg-slate-50 transition-colors">
                    <img src={imgSrc} alt={property.title} className="w-full sm:w-20 h-20 object-cover rounded-lg shrink-0" />
                    <div className="flex-grow min-w-0">
                      <h3 className="font-semibold text-slate-900 truncate">{property.title}</h3>
                      <p className="text-xs text-slate-500">{property.location}</p>
                      <p className="text-emerald-600 font-medium text-xs mt-1">PKR {Number(property.price_per_night).toLocaleString()} / night</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${statusCfg.color}`}>
                        <StatusIcon className="h-3.5 w-3.5" />
                        {statusCfg.label}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                        onClick={() => deleteProperty(property.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-14 text-slate-400">
              <Home className="h-10 w-10 mx-auto mb-3 text-slate-300" />
              <p className="text-sm mb-4">You haven't listed any properties yet.</p>
              <Link href="/manage-property/new">
                <Button className="bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer">List Your First Property</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Recent Bookings */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h2 className="font-semibold text-slate-900">Recent Bookings</h2>
          </div>
          {bookings.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {bookings.slice(0, 8).map(booking => (
                <div key={booking.id} className="flex justify-between items-center p-4 hover:bg-slate-50 transition-colors">
                  <div>
                    <p className="font-medium text-slate-900 text-sm">{booking.guest?.name || 'Guest'}</p>
                    <p className="text-xs text-slate-400">{booking.properties?.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{booking.check_in_date} → {booking.check_out_date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-emerald-600">PKR {Number(booking.total_price).toLocaleString()}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                        booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-slate-100 text-slate-600'
                      }`}>{booking.status}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-10 text-center text-slate-400 text-sm">No bookings yet.</div>
          )}
        </div>
      </div>
    </HostLayout>
  );
};

export default HostDashboard;
