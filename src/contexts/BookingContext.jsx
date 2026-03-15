"use client";


import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from './AuthContext';
import { toast } from '@/components/ui/use-toast';

const BookingContext = createContext();

export const useBookings = () => useContext(BookingContext);

export const BookingProvider = ({ children }) => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch bookings when user changes
  useEffect(() => {
    if (user) {
      fetchUserBookings();
    } else {
      setBookings([]);
    }
  }, [user]);

  const fetchUserBookings = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Fetch bookings where user is guest OR user is host of the property
      // We rely on RLS policies to filter what the user can see.
      // "Users can view own bookings" policy handles: (auth.uid() = guest_id) OR (EXISTS (SELECT 1 FROM properties WHERE properties.id = bookings.property_id AND properties.host_id = auth.uid()))
      
      const { data: rlsData, error: rlsError } = await supabase
        .from('bookings')
        .select(`
          *,
          properties:properties!property_id (
            title,
            images,
            location,
            host_id
          )
        `)
        .order('created_at', { ascending: false });

      if (rlsError) throw rlsError;
      setBookings(rlsData || []);
    } catch (error) {
      console.error('Failed to fetch bookings', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not load bookings.' });
    } finally {
      setLoading(false);
    }
  };

  const createBooking = async (property, bookingDetails) => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Authentication Required', description: 'Please login to book a stay.' });
      return false;
    }

    setLoading(true);
    try {
      // 1. Check availability (simplified: check if overlapping confirmed bookings exist)
      // Corrected OR syntax for overlapping dates check
      // Logic: (StartA <= EndB) and (EndA >= StartB)
      // Supabase syntax: and(check_in_date.lte.EndB, check_out_date.gte.StartB)
      
      const { data: conflicts, error: conflictError } = await supabase
        .from('bookings')
        .select('id')
        .eq('property_id', property.id)
        .neq('status', 'cancelled')
        .or(`and(check_in_date.lte.${bookingDetails.checkOut},check_out_date.gte.${bookingDetails.checkIn})`);

      if (conflictError) throw conflictError;
      
      if (conflicts && conflicts.length > 0) {
        throw new Error('Property is not available for these dates.');
      }

      // 2. Create Booking
      // Calculate total price based on nights * price per night
      const nights = Math.ceil((new Date(bookingDetails.checkOut) - new Date(bookingDetails.checkIn)) / (1000 * 60 * 60 * 24));
      const totalPrice = nights * property.price_per_night;

      const { data, error } = await supabase
        .from('bookings')
        .insert([{
          guest_id: user.id,
          property_id: property.id,
          check_in_date: bookingDetails.checkIn,
          check_out_date: bookingDetails.checkOut,
          num_adults: bookingDetails.guests || 1, // Simplified for now
          num_children: 0,
          total_price: totalPrice,
          status: property.type === 'instant_book' ? 'confirmed' : 'pending' // Assuming type field exists or defaulted
        }])
        .select()
        .single();

      if (error) throw error;

      setBookings(prev => [data, ...prev]);
      toast({ title: 'Booking Request Sent!', description: `Your request for ${property.title} has been submitted.` });
      return true;
    } catch (error) {
      toast({ variant: 'destructive', title: 'Booking Failed', description: error.message });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (bookingId, status) => {
     try {
      const { data, error } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', bookingId)
        .select()
        .single();

      if (error) throw error;
      
      setBookings(prev => prev.map(b => b.id === bookingId ? data : b));
      toast({ title: 'Booking Updated', description: `Booking status changed to ${status}` });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Update Failed', description: error.message });
    }
  };

  const cancelBooking = async (bookingId) => {
    return updateBookingStatus(bookingId, 'cancelled');
  };

  const value = {
    bookings,
    loading,
    createBooking,
    fetchUserBookings,
    updateBookingStatus,
    cancelBooking
  };

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
};
