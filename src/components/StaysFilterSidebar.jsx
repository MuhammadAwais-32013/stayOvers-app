"use client";


import React, { useState } from 'react';
import { SlidersHorizontal, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { PROPERTY_TYPES, AMENITIES_LIST } from '@/lib/staysMockData';
import { motion, AnimatePresence } from 'framer-motion';

const FilterSection = ({ title, children, isOpen, onToggle }) => (
  <div className="border-b border-gray-100 py-4 last:border-0">
    <button 
      onClick={onToggle}
      className="flex items-center justify-between w-full text-left mb-2 font-semibold text-gray-900 hover:text-emerald-600 transition-colors"
    >
      {title}
      {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
    </button>
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden"
        >
          <div className="pt-2 pb-1">
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

const StaysFilterSidebar = ({ filters, onFilterChange, onReset }) => {
  const [sections, setSections] = useState({
    price: true,
    type: true,
    amenities: true,
    rating: true
  });

  const toggleSection = (section) => {
    setSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handlePriceChange = (value) => {
    onFilterChange({ ...filters, priceRange: value });
  };

  const handleTypeChange = (type) => {
    const current = filters.propertyTypes || [];
    const updated = current.includes(type) 
      ? current.filter(t => t !== type)
      : [...current, type];
    onFilterChange({ ...filters, propertyTypes: updated });
  };

  const handleAmenityChange = (amenity) => {
    const current = filters.amenities || [];
    const updated = current.includes(amenity)
      ? current.filter(a => a !== amenity)
      : [...current, amenity];
    onFilterChange({ ...filters, amenities: updated });
  };

  const handleRatingChange = (rating) => {
    onFilterChange({ ...filters, minRating: rating });
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sticky top-28 h-fit max-h-[85vh] overflow-y-auto custom-scrollbar">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 text-gray-900 font-bold text-lg">
          <SlidersHorizontal className="h-5 w-5 text-emerald-600" />
          Filters
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onReset}
          className="text-gray-500 hover:text-red-500 h-8 px-2"
        >
          <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
          Reset
        </Button>
      </div>

      {/* Price Range */}
      <FilterSection 
        title="Price Range" 
        isOpen={sections.price} 
        onToggle={() => toggleSection('price')}
      >
        <div className="px-1 pt-2 pb-4">
          <Slider
            defaultValue={[0, 1000]}
            value={filters.priceRange}
            min={0}
            max={1000}
            step={10}
            onValueChange={handlePriceChange}
            className="my-4"
          />
          <div className="flex items-center justify-between text-sm text-gray-600 font-medium">
            <span>${filters.priceRange[0]}</span>
            <span>${filters.priceRange[1]}+</span>
          </div>
        </div>
      </FilterSection>

      {/* Property Type */}
      <FilterSection 
        title="Property Type" 
        isOpen={sections.type} 
        onToggle={() => toggleSection('type')}
      >
        <div className="space-y-3">
          {PROPERTY_TYPES.map((type) => (
            <div key={type} className="flex items-center space-x-3">
              <Checkbox 
                id={`type-${type}`} 
                checked={filters.propertyTypes.includes(type)}
                onCheckedChange={() => handleTypeChange(type)}
              />
              <label 
                htmlFor={`type-${type}`} 
                className="text-sm text-gray-600 cursor-pointer select-none flex-1"
              >
                {type}
              </label>
            </div>
          ))}
        </div>
      </FilterSection>

      {/* Amenities */}
      <FilterSection 
        title="Amenities" 
        isOpen={sections.amenities} 
        onToggle={() => toggleSection('amenities')}
      >
        <div className="space-y-3">
          {AMENITIES_LIST.map((amenity) => (
            <div key={amenity} className="flex items-center space-x-3">
              <Checkbox 
                id={`amenity-${amenity}`}
                checked={filters.amenities.includes(amenity)}
                onCheckedChange={() => handleAmenityChange(amenity)}
              />
              <label 
                htmlFor={`amenity-${amenity}`}
                className="text-sm text-gray-600 cursor-pointer select-none flex-1"
              >
                {amenity}
              </label>
            </div>
          ))}
        </div>
      </FilterSection>

      {/* Rating */}
      <FilterSection 
        title="Rating" 
        isOpen={sections.rating} 
        onToggle={() => toggleSection('rating')}
      >
        <div className="flex flex-wrap gap-2">
          {[3, 4, 4.5].map((rating) => (
            <div 
              key={rating}
              onClick={() => handleRatingChange(rating)}
              className={cn(
                "cursor-pointer px-3 py-1.5 rounded-full border text-sm transition-all",
                filters.minRating === rating
                  ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
                  : "bg-white border-gray-200 text-gray-600 hover:border-emerald-300"
              )}
            >
              {rating}+ Stars
            </div>
          ))}
        </div>
      </FilterSection>
    </div>
  );
};

export default StaysFilterSidebar;
