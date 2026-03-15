"use client";


import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from './AuthContext';
import { toast } from '@/components/ui/use-toast';

const SavedPropertiesContext = createContext();

export const useSavedProperties = () => useContext(SavedPropertiesContext);

export const SavedPropertiesProvider = ({ children }) => {
  const { user } = useAuth();
  const [savedProperties, setSavedProperties] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchSavedProperties();

      const channel = supabase
        .channel('public:saved_properties')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'saved_properties', filter: `guest_id=eq.${user.id}` }, () => {
          fetchSavedProperties();
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } else {
      setSavedProperties([]);
    }
  }, [user]);

  const fetchSavedProperties = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('saved_properties')
        .select('*, property:properties(*)')
        .eq('guest_id', user.id);

      if (error) throw error;
      setSavedProperties(data || []);
    } catch (error) {
      console.error('Error fetching saved properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToSaved = async (propertyId) => {
    if (!user) {
      toast({ title: 'Login Required', description: 'Please login to save properties.' });
      return;
    }
    try {
      const { error } = await supabase
        .from('saved_properties')
        .insert([{ guest_id: user.id, property_id: propertyId }]);

      if (error) {
        if (error.code === '23505') { // Unique violation
          toast({ description: 'Property is already saved.' });
          return;
        }
        throw error;
      }
      toast({ title: 'Saved', description: 'Property added to your wishlist.' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  const removeFromSaved = async (propertyId) => {
    if (!user) return;
    try {
      const { error } = await supabase
        .from('saved_properties')
        .delete()
        .match({ guest_id: user.id, property_id: propertyId });

      if (error) throw error;
      toast({ title: 'Removed', description: 'Property removed from wishlist.' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  const isSaved = (propertyId) => {
    return savedProperties.some(sp => sp.property_id === propertyId);
  };

  const value = {
    savedProperties,
    loading,
    addToSaved,
    removeFromSaved,
    isSaved
  };

  return <SavedPropertiesContext.Provider value={value}>{children}</SavedPropertiesContext.Provider>;
};
