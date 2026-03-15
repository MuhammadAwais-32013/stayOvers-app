"use client";

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { motion } from 'framer-motion';
import { Calendar, MapPin, DollarSign, Clock, Heart, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import Link from 'next/link';

const GuestDashboard = () => {
  const { user, profile } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      if (!user || !user.id) {
        setLoading(false);
        return;
      }

      try {
        // Fetch bookings for this guest
        const { data: bookingsData, error: bookingsError } = await supabase
          .from('bookings')
          .select('*, properties:property_id(title, location, images)')
          .eq('guest_id', user.id)
          .order('created_at', { ascending: false });

        if (bookingsError) throw bookingsError;
        setBookings(bookingsData || []);

        // Fetch saved properties
        const { data: savedData, error: savedError } = await supabase
          .from('saved_properties')
          .select('*, property:property_id(id, title, location, images, price_per_night)')
          .eq('guest_id', user.id);

        if (savedError) throw savedError;
        setSaved(savedData || []);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to load dashboard data' });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleCancel = async (bookingId) => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', bookingId);

      if (error) throw error;
      setBookings(bookings.map(b => b.id === bookingId ? { ...b, status: 'cancelled' } : b));
      toast({ title: 'Booking Cancelled', description: 'Your reservation has been cancelled.' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const upcomingBookings = bookings.filter(b => b.check_in_date >= today && b.status !== 'cancelled');
  const pastBookings = bookings.filter(b => b.check_in_date < today || b.status === 'cancelled');

  const totalSpent = bookings
    .filter(b => b.status === 'confirmed' || b.status === 'completed')
    .reduce((sum, b) => sum + Number(b.total_price), 0);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center pt-16"><Loader2 className="animate-spin h-8 w-8 text-emerald-600" /></div>;
  }

  const displayName = profile?.name || user?.name || user?.user_metadata?.name || 'Guest';

  return (
    <div className="min-h-screen bg-slate-50 pt-8 pb-20 px-4">
      <div className="container mx-auto max-w-6xl space-y-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome, {displayName}!</h1>
          <p className="text-gray-600">Here's what's happening with your trips.</p>
        </header>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="p-3 bg-emerald-100 rounded-lg text-emerald-600">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Bookings</p>
              <p className="text-2xl font-bold text-gray-900">{bookings.length}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
              <Heart className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Saved Stays</p>
              <p className="text-2xl font-bold text-gray-900">{saved.length}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="p-3 bg-amber-100 rounded-lg text-amber-600">
              <DollarSign className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Spent</p>
              <p className="text-2xl font-bold text-gray-900">PKR {totalSpent.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Upcoming Trips */}
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <Clock className="h-5 w-5 mr-2 text-emerald-600" />
            Upcoming Trips
          </h2>
          {upcomingBookings.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {upcomingBookings.map((booking) => {
                const images = booking.properties?.images;
                const imgSrc = Array.isArray(images) ? (images[0]?.url || images[0]) : (images || 'https://via.placeholder.com/300');
                return (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={booking.id}
                    className="bg-white rounded-xl overflow-hidden shadow-lg border border-gray-100 flex flex-col sm:flex-row hover:shadow-xl transition-shadow"
                  >
                    <div className="sm:w-48 h-48 sm:h-auto shrink-0 relative">
                      <img
                        src={imgSrc}
                        alt={booking.properties?.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 right-2 bg-emerald-500 text-white text-xs px-2 py-1 rounded font-medium capitalize">
                        {booking.status}
                      </div>
                    </div>
                    <div className="p-6 flex flex-col justify-between flex-grow">
                      <div>
                        <h3 className="font-bold text-lg text-gray-900 mb-1">{booking.properties?.title}</h3>
                        <div className="flex items-center text-gray-500 text-sm mb-4">
                          <MapPin className="h-4 w-4 mr-1" />
                          {booking.properties?.location}
                        </div>
                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex justify-between">
                            <span>Check-in:</span>
                            <span className="font-medium">{booking.check_in_date}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Check-out:</span>
                            <span className="font-medium">{booking.check_out_date}</span>
                          </div>
                          <div className="flex justify-between pt-2 border-t border-gray-100 mt-2">
                            <span className="font-semibold text-gray-900">Total</span>
                            <span className="font-bold text-emerald-600">PKR {Number(booking.total_price).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-gray-100 flex space-x-3">
                        {booking.status === 'pending' && (
                          <Button variant="outline" size="sm" className="flex-1 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => handleCancel(booking.id)}>
                            Cancel
                          </Button>
                        )}
                        <Link href="/add-ons" className="flex-1">
                          <Button size="sm" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                            Add Services
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          ) : (
            <div className="bg-white rounded-xl p-8 text-center border border-gray-200">
              <AlertCircle className="h-10 w-10 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900">No upcoming trips</h3>
              <p className="text-gray-500 mb-6">Time to plan your next adventure!</p>
              <Link href="/stays">
                <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">Browse Stays</Button>
              </Link>
            </div>
          )}
        </section>

        {/* Saved Properties */}
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <Heart className="h-5 w-5 mr-2 text-red-500" />
            Saved Stays
          </h2>
          {saved.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {saved.map((item) => {
                const prop = item.property;
                if (!prop) return null;
                const images = prop.images;
                const imgSrc = Array.isArray(images) ? (images[0]?.url || images[0]) : (images || 'https://via.placeholder.com/300');
                return (
                  <Link href={`/properties/${prop.id}`} key={item.id} className="block group">
                    <div className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all border border-gray-100">
                      <div className="h-48 overflow-hidden relative">
                        <img
                          src={imgSrc}
                          alt={prop.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-gray-900 truncate">{prop.title}</h3>
                        <p className="text-sm text-gray-500 mb-2">{prop.location}</p>
                        <p className="font-semibold text-emerald-600">PKR {Number(prop.price_per_night).toLocaleString()} <span className="text-xs text-gray-400 font-normal">/ night</span></p>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              <p className="text-gray-500">You haven't saved any properties yet.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default GuestDashboard;
