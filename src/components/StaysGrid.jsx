"use client";


import React from 'react';
import PropertyCard from '@/components/PropertyCard';
import { motion } from 'framer-motion';
import { SearchX, Loader2 } from 'lucide-react';

const StaysGrid = ({ stays, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 min-h-[400px]">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden h-[400px] animate-pulse">
            <div className="h-64 bg-gray-200" />
            <div className="p-5 space-y-4">
              <div className="h-6 bg-gray-200 rounded w-3/4" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
              <div className="flex justify-between pt-4">
                 <div className="h-4 bg-gray-200 rounded w-1/4" />
                 <div className="h-4 bg-gray-200 rounded w-1/4" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (stays.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-200 text-center">
        <div className="bg-white p-4 rounded-full shadow-sm mb-4">
          <SearchX className="h-10 w-10 text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No properties found</h3>
        <p className="text-gray-500 max-w-sm">
          We couldn't find any stays matching your current filters. Try adjusting your search criteria or resetting filters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
      {stays.map((stay, index) => (
        <motion.div
          key={stay.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
        >
          <PropertyCard property={stay} />
        </motion.div>
      ))}
    </div>
  );
};

export default StaysGrid;
