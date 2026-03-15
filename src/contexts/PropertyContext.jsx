"use client";


import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { toast } from '@/components/ui/use-toast';
import { useAuth } from './AuthContext';

const PropertyContext = createContext();

export const useProperties = () => useContext(PropertyContext);

export const PropertyProvider = ({ children }) => {
  /* eslint-disable no-unused-vars */
  const { user } = useAuth();
  /* eslint-enable no-unused-vars */
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    location: '',
    checkIn: '',
    checkOut: '',
    adults: 0,
    children: 0,
    category: '',
    minPrice: null,
    maxPrice: null
  });

  useEffect(() => {
    fetchProperties();

    // Real-time subscription
    const channel = supabase
      .channel('public:properties')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'properties' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setProperties((prev) => [payload.new, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setProperties((prev) => prev.map((p) => (p.id === payload.new.id ? payload.new : p)));
        } else if (payload.eventType === 'DELETE') {
          setProperties((prev) => prev.filter((p) => p.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchProperties = async (retryCount = 0) => {
    try {
      setLoading(true);
      let query = supabase.from('properties').select('*');

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) {
        // If it's a recursion error or timeout, we might want to retry once
        if (retryCount < 2 && (error.code === '42P17' || error.message.includes('recursion'))) {
          console.warn('Retrying property fetch due to potential policy recursion...', retryCount + 1);
          setTimeout(() => fetchProperties(retryCount + 1), 1000);
          return;
        }
        throw error;
      }
      setProperties(data || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching properties:', err);
      setError(err.message);
      // Fallback to empty array on error to prevent UI crashes
      setProperties([]);

      // Only show toast for non-recursion errors to avoid spamming if it's a persistent config issue
      if (!err.message.includes('recursion')) {
        toast({ variant: 'destructive', title: 'Error loading properties', description: 'Please try refreshing the page.' });
      }
    } finally {
      setLoading(false);
    }
  };

  const search = async (searchFilters) => {
    setLoading(true);
    setFilters(prev => ({ ...prev, ...searchFilters }));

    try {
      let query = supabase.from('properties').select('*');

      if (searchFilters.location) {
        query = query.ilike('location', `%${searchFilters.location}%`);
      }
      if (searchFilters.category) {
        query = query.eq('category', searchFilters.category);
      }
      if (searchFilters.minPrice) {
        query = query.gte('price', searchFilters.minPrice);
      }
      if (searchFilters.maxPrice) {
        query = query.lte('price', searchFilters.maxPrice);
      }

      const totalGuests = (parseInt(searchFilters.adults) || 0) + (parseInt(searchFilters.children) || 0);
      if (totalGuests > 0) {
        query = query.gte('guests_capacity', totalGuests);
      }

      const { data, error } = await query;

      if (error) throw error;
      setProperties(data || []);
    } catch (err) {
      console.error('Search error:', err);
      toast({ variant: 'destructive', title: 'Search Failed', description: err.message });
      // Fallback to empty on search failure
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  const createProperty = async (propertyData) => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('properties')
        .insert([{ ...propertyData, host_id: user.id }])
        .select()
        .single();

      if (error) throw error;
      toast({ title: 'Property Listed', description: 'Your property is now live!' });
      return data;
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: err.message });
      throw err;
    }
  };

  const updateProperty = async (id, updates) => {
    try {
      const { data, error } = await supabase
        .from('properties')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      toast({ title: 'Property Updated' });
      return data;
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: err.message });
      throw err;
    }
  };

  const deleteProperty = async (id) => {
    try {
      const { error } = await supabase.from('properties').delete().eq('id', id);
      if (error) throw error;
      toast({ title: 'Property Deleted' });
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: err.message });
      throw err;
    }
  };

  const resetFilters = () => {
    setFilters({
      location: '',
      checkIn: '',
      checkOut: '',
      adults: 0,
      children: 0,
      category: '',
      minPrice: null,
      maxPrice: null
    });
    fetchProperties();
  };

  const value = {
    properties,
    loading,
    error,
    filters,
    search,
    applyFilters: search,
    resetFilters,
    createProperty,
    updateProperty,
    deleteProperty
  };

  return <PropertyContext.Provider value={value}>{children}</PropertyContext.Provider>;
};
