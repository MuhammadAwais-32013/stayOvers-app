"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Home, TreePine, Crown, Castle, Waves, Building } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

import { useRouter } from 'next/navigation';

const CategorySection = () => {
  const router = useRouter();

  const categories = [
    {
      name: 'Twin Beds',
      icon: Home,
      color: 'from-blue-400 to-cyan-400'
    },
    {
      name: 'Majestic & Unique',
      icon: Castle,
      color: 'from-orange-400 to-red-400'
    },
    {
      name: 'Cabins & Cottages',
      icon: TreePine,
      color: 'from-green-400 to-emerald-400'
    },
    {
      name: 'Luxury Villas',
      icon: Crown,
      color: 'from-purple-400 to-pink-400'
    },
    {
      name: 'Waterfront',
      icon: Waves,
      color: 'from-sky-400 to-blue-500'
    },
    {
      name: 'Rooms & Apartments',
      icon: Building,
      color: 'from-slate-400 to-gray-500'
    }
  ];

  const handleCategoryClick = (category) => {
    // Map UI names to DB names if needed
    let dbCategory = category;
    if (category === 'Majestic & Unique') {
      dbCategory = 'Majestic & Unique'; // DB spelling
    } else if (category === 'Twin Beds') {
      dbCategory = 'Twin beds'; // DB spelling
    }
    router.push(`/stays?category=${encodeURIComponent(dbCategory)}`);
  };

  return (
    <section className="py-16 md:py-24 px-4 bg-gradient-to-b from-slate-50 to-white">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Browse by Category
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Explore our curated collection of unique stays across Pakistan
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
          {categories.map((category, index) => (
            <motion.button
              key={category.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleCategoryClick(category.name)}
              className="group relative bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
              <div className="relative z-10">
                <div className={`inline-flex p-4 rounded-xl bg-gradient-to-br ${category.color} mb-4`}>
                  <category.icon className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-sm md:text-base font-semibold text-gray-900 group-hover:text-emerald-600 transition-colors">
                  {category.name}
                </h3>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategorySection;