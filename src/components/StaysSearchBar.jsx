"use client";


import React, { useState, useEffect } from 'react';
import { Search, MapPin, Calendar, Users, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { toast } from '@/components/ui/use-toast';

const LOCATIONS = ['Hunza', 'Islamabad', 'Lahore', 'Karachi', 'Skardu', 'Naran', 'Murree', 'Swat'];

const StaysSearchBar = ({ onSearch }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [filters, setFilters] = useState({
    location: '',
    checkIn: '',
    checkOut: '',
    guests: 1
  });
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 300); // 300px aligns roughly with leaving hero
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleLocationSelect = (loc) => {
    setFilters({ ...filters, location: loc });
    setShowSuggestions(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(filters);
    toast({
      title: "Search Updated",
      description: `Searching stays in ${filters.location || 'all locations'}.`,
      className: "bg-emerald-50 border-emerald-200 text-emerald-900"
    });
  };

  const filteredLocations = LOCATIONS.filter(l => 
    l.toLowerCase().includes(filters.location.toLowerCase())
  );

  return (
    <motion.div 
      className={cn(
        "w-full z-40 transition-all duration-300 py-4",
        isScrolled ? "sticky top-16 bg-white/90 backdrop-blur-md shadow-md border-b border-gray-100" : "relative -mt-8 mb-8"
      )}
    >
      <div className="container mx-auto px-4">
        <form 
          onSubmit={handleSubmit}
          className={cn(
            "bg-white rounded-2xl p-3 flex flex-col lg:flex-row gap-3 transition-all duration-300",
            isScrolled ? "shadow-none bg-transparent" : "shadow-xl border border-gray-100"
          )}
        >
          {/* Location Input */}
          <div className="relative flex-1 min-w-[200px] group">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
              <MapPin className="h-5 w-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
            </div>
            <input
              type="text"
              name="location"
              value={filters.location}
              onChange={handleChange}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)} // Delay for click
              placeholder="Where are you going?"
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all placeholder:text-gray-400 text-gray-900"
            />
            
            {/* Autocomplete Dropdown */}
            {showSuggestions && filters.location && filteredLocations.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50">
                {filteredLocations.map((loc) => (
                  <div 
                    key={loc}
                    onClick={() => handleLocationSelect(loc)}
                    className="px-4 py-2 hover:bg-emerald-50 cursor-pointer text-gray-700 flex items-center"
                  >
                    <MapPin className="h-4 w-4 mr-2 text-emerald-500" />
                    {loc}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Dates */}
          <div className="flex flex-1 gap-2 min-w-[200px]">
             <div className="relative flex-1 group">
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                  <Calendar className="h-4 w-4 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
                </div>
                <input
                  type="date"
                  name="checkIn"
                  value={filters.checkIn}
                  onChange={handleChange}
                  className="w-full pl-9 pr-2 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all text-sm text-gray-900"
                />
             </div>
             <div className="relative flex-1 group">
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                  <Calendar className="h-4 w-4 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
                </div>
                <input
                  type="date"
                  name="checkOut"
                  value={filters.checkOut}
                  onChange={handleChange}
                  className="w-full pl-9 pr-2 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all text-sm text-gray-900"
                />
             </div>
          </div>

          {/* Guests */}
          <div className="relative w-full lg:w-40 group">
             <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
               <Users className="h-5 w-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
             </div>
             <select
                name="guests"
                value={filters.guests}
                onChange={handleChange}
                className="w-full pl-10 pr-8 py-3 bg-gray-50 border border-transparent rounded-xl focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all appearance-none cursor-pointer text-gray-900"
             >
                {[1,2,3,4,5,6,7,8,9,10, '10+'].map(num => (
                  <option key={num} value={num}>{num} Guest{num !== 1 && 's'}</option>
                ))}
             </select>
          </div>

          {/* Search Button */}
          <Button 
            type="submit" 
            className="w-full lg:w-auto px-8 py-3 h-auto bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-lg shadow-emerald-200 transition-all hover:scale-105"
          >
            <Search className="h-5 w-5 lg:mr-2" />
            <span className="hidden lg:inline">Search</span>
            <span className="lg:hidden">Search Properties</span>
          </Button>
        </form>
      </div>
    </motion.div>
  );
};

export default StaysSearchBar;
