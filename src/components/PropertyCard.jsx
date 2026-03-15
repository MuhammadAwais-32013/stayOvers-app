"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, MapPin, Heart, Bed, Bath, Users, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

const PropertyCard = ({ property }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFavorite, setIsFavorite] = useState(property.isFavorite);

  const images = Array.isArray(property.images) && property.images.length > 0 ? property.images : ['/placeholder.jpg'];

  const nextImage = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const toggleFavorite = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setIsFavorite(!isFavorite);
    toast({
      title: isFavorite ? "Removed from favorites" : "Added to favorites",
      description: isFavorite ? `${property.title} has been removed.` : `${property.title} has been saved.`,
      className: isFavorite ? "" : "border-emerald-500 bg-emerald-50"
    });
  };

  const price = property.price_per_night || property.price || 0;
  const guests = property.max_guests || property.guests_capacity || 0;

  return (
    <Link href={`/properties/${property.id}`} className="block h-full">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -5 }}
        transition={{ duration: 0.3 }}
        className="group bg-white rounded-xl shadow-lg hover:shadow-2xl overflow-hidden border border-gray-100 flex flex-col h-full"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Image Carousel */}
        <div className="relative h-64 overflow-hidden bg-gray-200">
          <motion.div
            key={currentImageIndex}
            initial={{ opacity: 0.8 }}
            animate={{ opacity: 1, scale: isHovered ? 1.05 : 1 }}
            transition={{ duration: 0.4 }}
            className="relative w-full h-full"
          >
            <Image
              src={images[currentImageIndex]}
              alt={property.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              priority={false}
            />
          </motion.div>

          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-60" />

          <button
            onClick={toggleFavorite}
            className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-sm shadow-sm hover:bg-white transition-all z-10"
          >
            <Heart className={cn("h-5 w-5 transition-colors", isFavorite ? "fill-red-500 text-red-500" : "text-gray-600")} />
          </button>

          <AnimatePresence>
            {isHovered && images.length > 1 && (
              <>
                <motion.button
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  onClick={prevImage}
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/80 hover:bg-white text-gray-800 shadow-md transition-colors"
                >
                  <ChevronLeft className="h-5 w-5" />
                </motion.button>
                <motion.button
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  onClick={nextImage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/80 hover:bg-white text-gray-800 shadow-md transition-colors"
                >
                  <ChevronRight className="h-5 w-5" />
                </motion.button>
              </>
            )}
          </AnimatePresence>

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex space-x-1.5">
            {images.map((_, idx) => (
              <div
                key={idx}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300 shadow-sm",
                  idx === currentImageIndex ? "w-6 bg-white" : "w-1.5 bg-white/50"
                )}
              />
            ))}
          </div>

          <div className="absolute top-3 left-3">
            <Badge className="bg-emerald-600/90 hover:bg-emerald-700 text-white backdrop-blur-md">
              {property.category || property.type}
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col flex-grow">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-bold text-lg text-gray-900 line-clamp-1 group-hover:text-emerald-700 transition-colors">
              {property.title}
            </h3>
            <div className="flex items-center space-x-1 bg-yellow-50 px-2 py-1 rounded-md">
              <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
              <span className="text-xs font-bold text-gray-700">{property.rating || 'New'}</span>
              <span className="text-xs text-gray-400">({property.reviews_count || 0})</span>
            </div>
          </div>

          <div className="flex items-center text-gray-500 text-sm mb-4">
            <MapPin className="h-4 w-4 mr-1 text-emerald-500" />
            <span className="line-clamp-1">{property.location}</span>
          </div>

          <div className="flex items-center justify-between py-3 border-t border-gray-100 mb-4">
            <div className="flex items-center text-gray-600 text-xs sm:text-sm" title="Bedrooms">
              <Bed className="h-4 w-4 mr-1.5" />
              {property.bedrooms} Bed
            </div>
            <div className="flex items-center text-gray-600 text-xs sm:text-sm" title="Bathrooms">
              <Bath className="h-4 w-4 mr-1.5" />
              {property.bathrooms} Bath
            </div>
            <div className="flex items-center text-gray-600 text-xs sm:text-sm" title="Guests">
              <Users className="h-4 w-4 mr-1.5" />
              {guests} Guests
            </div>
          </div>

          <div className="mt-auto flex items-center justify-between">
            <div>
              <span className="text-xl font-bold text-emerald-700">PKR {Number(price).toLocaleString()}</span>
              <span className="text-gray-500 text-sm"> / night</span>
            </div>

            <Button
              className="bg-gray-900 text-white hover:bg-emerald-600 transition-colors shadow-none hover:shadow-lg"
              size="sm"
            >
              <Eye className="h-4 w-4 mr-2" />
              View
            </Button>
          </div>
        </div>
      </motion.div>
    </Link>
  );
};

export default PropertyCard;
