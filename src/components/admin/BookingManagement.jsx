"use client";

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2 } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

const BookingManagement = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*, guest:guest_id(name, email), properties:property_id(title)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100">
        <h2 className="text-xl font-bold text-gray-900">Bookings</h2>
        <p className="text-sm text-gray-500 mt-1">View all bookings (approve/cancel is managed by hosts)</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-500 font-medium">
            <tr>
              <th className="px-6 py-4">Guest</th>
              <th className="px-6 py-4">Property</th>
              <th className="px-6 py-4">Dates</th>
              <th className="px-6 py-4">Total</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="5" className="p-8 text-center"><Loader2 className="animate-spin h-6 w-6 mx-auto text-emerald-600" /></td></tr>
            ) : bookings.length > 0 ? bookings.map((booking) => (
              <tr key={booking.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{booking.guest?.name || 'Unknown'}</div>
                  <div className="text-xs text-gray-500">{booking.guest?.email}</div>
                </td>
                <td className="px-6 py-4 text-gray-700 font-medium">{booking.properties?.title}</td>
                <td className="px-6 py-4 text-gray-500 text-xs">
                  {booking.check_in_date} <br /> to {booking.check_out_date}
                </td>
                <td className="px-6 py-4 font-bold text-emerald-600">PKR {Number(booking.total_price).toLocaleString()}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-medium uppercase ${booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                      booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                    }`}>
                    {booking.status}
                  </span>
                </td>
              </tr>
            )) : (
              <tr><td colSpan="5" className="p-8 text-center text-gray-500">No bookings yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BookingManagement;
