"use client";

import React, { useEffect, useState } from 'react';
import { Users, Home, Calendar, DollarSign, Activity, ArrowUpRight, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/customSupabaseClient';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    properties: 0,
    bookings: 0,
    revenue: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch counts in parallel
      const [usersRes, propertiesRes, bookingsRes, revenueRes, logsRes] = await Promise.all([
        supabase.from('users').select('*', { count: 'exact', head: true }),
        supabase.from('properties').select('*', { count: 'exact', head: true }),
        supabase.from('bookings').select('*', { count: 'exact', head: true }),
        supabase.from('bookings').select('total_price'),
        supabase.from('admin_audit_logs').select('*').order('created_at', { ascending: false }).limit(5),
      ]);

      const totalRevenue = (revenueRes.data || []).reduce((sum, b) => sum + Number(b.total_price || 0), 0);

      setStats({
        users: usersRes.count || 0,
        properties: propertiesRes.count || 0,
        bookings: bookingsRes.count || 0,
        revenue: totalRevenue
      });

      setRecentActivity(logsRes.data || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, prefix = '' }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-all"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900 mt-1">{prefix}{value.toLocaleString()}</h3>
        </div>
        <div className={`p-3 rounded-lg ${color} bg-opacity-10`}>
          <Icon className={`h-6 w-6 ${color.replace('bg-', 'text-')}`} />
        </div>
      </div>
    </motion.div>
  );

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-emerald-600" /></div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500">Welcome back! Here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Users" value={stats.users} icon={Users} color="bg-blue-500" />
        <StatCard title="Properties" value={stats.properties} icon={Home} color="bg-purple-500" />
        <StatCard title="Bookings" value={stats.bookings} icon={Calendar} color="bg-amber-500" />
        <StatCard title="Revenue" value={stats.revenue} icon={DollarSign} color="bg-emerald-500" prefix="PKR " />
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
          <Activity className="h-5 w-5 mr-2 text-emerald-600" />
          Recent Audit Logs
        </h3>
        <div className="space-y-4">
          {recentActivity.length > 0 ? recentActivity.map((log, i) => (
            <div key={log.id || i} className="flex items-start space-x-3 text-sm">
              <div className="w-2 h-2 mt-1.5 rounded-full bg-emerald-400 shrink-0" />
              <div>
                <p className="text-gray-900 font-medium">{log.action}</p>
                <p className="text-gray-500 text-xs">{new Date(log.created_at).toLocaleString()}</p>
              </div>
            </div>
          )) : (
            <p className="text-gray-400 text-sm">No recent audit logs.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
