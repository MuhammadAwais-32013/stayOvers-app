"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import StaysSearchBar from '@/components/StaysSearchBar';
import StaysFilterSidebar from '@/components/StaysFilterSidebar';
import StaysGrid from '@/components/StaysGrid';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { SlidersHorizontal, X } from 'lucide-react';

const StaysPage = () => {
  const [allProperties, setAllProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchCriteria, setSearchCriteria] = useState({
    location: '',
    checkIn: '',
    checkOut: '',
    guests: 1
  });
  const [filters, setFilters] = useState({
    priceRange: [0, 1000000],
    propertyTypes: [],
    amenities: [],
    minRating: 0
  });

  // Read URL params on mount (e.g. ?category=Twin+Beds)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get('category');
      if (cat) {
        setFilters(prev => ({
          ...prev,
          propertyTypes: [cat]
        }));
      }
    }
  }, []);

  // Fetch all approved properties from DB once
  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('properties')
          .select('*')
          .eq('status', 'approved')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setAllProperties(data || []);
      } catch (err) {
        console.error('Error fetching properties:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProperties();
  }, []);

  // Filter Logic — same as before but using DB field names
  const filteredStays = useMemo(() => {
    return allProperties.filter(stay => {
      // Search Criteria
      if (searchCriteria.location && !stay.location?.toLowerCase().includes(searchCriteria.location.toLowerCase())) {
        return false;
      }
      if (searchCriteria.guests > (stay.max_guests || stay.guests_capacity || 1)) {
        return false;
      }

      // Sidebar Filters
      const price = stay.price_per_night || stay.price || 0;
      if (price < filters.priceRange[0] || price > filters.priceRange[1]) {
        return false;
      }
      if (filters.propertyTypes.length > 0) {
        const stayCat = (stay.category || stay.type || '').toLowerCase();
        const matchesCategory = filters.propertyTypes.some(type => stayCat === type.toLowerCase());
        if (!matchesCategory) return false;
      }
      if (filters.amenities.length > 0 && Array.isArray(stay.amenities)) {
        const stayAmenities = stay.amenities.map(a => typeof a === 'string' ? a.toLowerCase() : (a.name || '').toLowerCase());
        const hasAll = filters.amenities.every(a => stayAmenities.includes(a.toLowerCase()));
        if (!hasAll) return false;
      }
      if ((stay.rating || 0) < filters.minRating) {
        return false;
      }

      return true;
    });
  }, [allProperties, searchCriteria, filters]);

  const handleResetFilters = () => {
    setFilters({
      priceRange: [0, 1000],
      propertyTypes: [],
      amenities: [],
      minRating: 0
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative h-[60vh] min-h-[500px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1564013799919-ab600027ffc6"
            alt="Luxury Villa"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-gray-50" />
        </div>
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 drop-shadow-lg"
          >
            Discover Your Next <span className="text-emerald-400">Getaway</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg md:text-xl text-gray-200 font-light max-w-2xl mx-auto"
          >
            Explore top-rated homes, luxury villas, and cozy cottages across the most beautiful destinations.
          </motion.p>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pb-16 relative">
        {/* Search Bar - Sticky handled inside component */}
        <StaysSearchBar onSearch={setSearchCriteria} />

        <div className="flex flex-col lg:flex-row gap-8 mt-8">
          {/* Mobile Filter Toggle */}
          <div className="lg:hidden w-full mb-4">
            <Button
              onClick={() => setMobileFiltersOpen(true)}
              className="w-full flex items-center justify-center gap-2 bg-white text-gray-900 border border-gray-200 hover:bg-gray-50"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters & Sorting
            </Button>
          </div>

          {/* Sidebar - Desktop */}
          <div className="hidden lg:block w-80 flex-shrink-0">
            <StaysFilterSidebar
              filters={filters}
              onFilterChange={setFilters}
              onReset={handleResetFilters}
            />
          </div>

          {/* Sidebar - Mobile Drawer Overlay */}
          {mobileFiltersOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={() => setMobileFiltersOpen(false)}
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                className="relative w-full max-w-xs bg-white h-full shadow-2xl overflow-y-auto"
              >
                <div className="p-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                  <h2 className="font-bold text-lg">Filters</h2>
                  <Button variant="ghost" size="icon" onClick={() => setMobileFiltersOpen(false)}>
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                <div className="p-4">
                  <StaysFilterSidebar
                    filters={filters}
                    onFilterChange={setFilters}
                    onReset={handleResetFilters}
                  />
                </div>
                <div className="p-4 border-t border-gray-100 sticky bottom-0 bg-white">
                  <Button
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => setMobileFiltersOpen(false)}
                  >
                    Show {filteredStays.length} Stays
                  </Button>
                </div>
              </motion.div>
            </div>
          )}

          {/* Main Grid */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {searchCriteria.location ? `Stays in ${searchCriteria.location}` : 'All Properties'}
              </h2>
              <span className="text-gray-500 font-medium">
                {loading ? '...' : `${filteredStays.length} found`}
              </span>
            </div>

            <StaysGrid stays={filteredStays} loading={loading} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaysPage;
