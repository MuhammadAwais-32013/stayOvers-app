"use client";


import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Calendar, Users, Baby } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProperties } from '@/contexts/PropertyContext';
import { toast } from '@/components/ui/use-toast';

const SearchBar = () => {
  const { applyFilters, loading } = useProperties();
  
  const [localFilters, setLocalFilters] = useState({
    location: '',
    checkIn: '',
    checkOut: '',
    adults: '',
    children: ''
  });

  const handleChange = (e) => {
    const { id, value } = e.target;
    setLocalFilters(prev => ({ ...prev, [id]: value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    applyFilters({
      location: localFilters.location,
      adults: parseInt(localFilters.adults) || 0,
      children: parseInt(localFilters.children) || 0,
      minPrice: null, 
      maxPrice: null
    });
    
    toast({
      title: "Filters Applied",
      description: `Searching in ${localFilters.location || 'all locations'}...`
    });
  };

  return (
    <section className="relative -mt-20 z-10 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="container mx-auto max-w-6xl"
      >
        <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-2xl p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 md:gap-6">
            {/* Location */}
            <div className="relative">
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="location"
                  type="text"
                  value={localFilters.location}
                  onChange={handleChange}
                  placeholder="Where to?"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all text-gray-900"
                />
              </div>
            </div>

            {/* Check-in */}
            <div className="relative">
              <label htmlFor="checkIn" className="block text-sm font-medium text-gray-700 mb-2">
                Check-in
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="checkIn"
                  type="date"
                  value={localFilters.checkIn}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all text-gray-900"
                />
              </div>
            </div>

            {/* Check-out */}
            <div className="relative">
              <label htmlFor="checkOut" className="block text-sm font-medium text-gray-700 mb-2">
                Check-out
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="checkOut"
                  type="date"
                  value={localFilters.checkOut}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all text-gray-900"
                />
              </div>
            </div>

            {/* No. of Adults */}
            <div className="relative">
              <label htmlFor="adults" className="block text-sm font-medium text-gray-700 mb-2">
                No. of Adults
              </label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="adults"
                  type="number"
                  value={localFilters.adults}
                  onChange={handleChange}
                  placeholder="0"
                  min="1"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all text-gray-900"
                />
              </div>
            </div>

            {/* No. of Children */}
            <div className="relative">
              <label htmlFor="children" className="block text-sm font-medium text-gray-700 mb-2">
                No. of Children
              </label>
              <div className="relative">
                <Baby className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="children"
                  type="number"
                  value={localFilters.children}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all text-gray-900"
                />
              </div>
            </div>
          </div>

          <div className="mt-6">
            <Button 
              type="submit" 
              disabled={loading}
              className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-12 py-3 text-lg font-medium disabled:opacity-70"
            >
              <Search className="h-5 w-5 mr-2" />
              {loading ? 'Searching...' : 'Search Stays'}
            </Button>
          </div>
        </form>
      </motion.div>
    </section>
  );
};

export default SearchBar;
