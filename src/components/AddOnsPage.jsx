"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Loader2, Car, Camera, Utensils, Map as MapIcon, Plus } from 'lucide-react';
import Link from 'next/link';

// Mock add-on services data
const MOCK_ADDONS = [
  {
    id: 'addon1',
    service_type: 'Transport',
    description: 'Airport pickup and drop-off service with a comfortable SUV. Available 24/7.',
    price: 5000
  },
  {
    id: 'addon2',
    service_type: 'Guide',
    description: 'Professional local tour guide for full-day exploration of nearby attractions.',
    price: 8000
  },
  {
    id: 'addon3',
    service_type: 'Photography',
    description: 'Professional vacation photoshoot at scenic locations. 2-hour session with edited photos.',
    price: 15000
  },
  {
    id: 'addon4',
    service_type: 'Food',
    description: 'Traditional Pakistani breakfast delivered to your doorstep every morning.',
    price: 2500
  },
  {
    id: 'addon5',
    service_type: 'Transport',
    description: 'Full-day car rental with driver for sightseeing tours.',
    price: 12000
  },
  {
    id: 'addon6',
    service_type: 'Guide',
    description: 'Hiking guide for mountain trails with safety equipment included.',
    price: 6000
  }
];

const AddOnsPage = () => {
  const { user, profile } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      setServices(MOCK_ADDONS);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredServices = filter === 'all'
    ? services
    : services.filter(s => s.service_type.toLowerCase() === filter.toLowerCase());

  const getIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'transport': return <Car className="h-6 w-6" />;
      case 'photography': return <Camera className="h-6 w-6" />;
      case 'food': return <Utensils className="h-6 w-6" />;
      case 'guide': return <MapIcon className="h-6 w-6" />;
      default: return <Plus className="h-6 w-6" />;
    }
  };

  const handleAddToBooking = (serviceId) => {
    toast({ description: "Please select a booking from your dashboard to add this service." });
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-8 pb-20 px-4">
      <div className="container mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Enhance Your Trip</h1>
            <p className="text-gray-600">Discover premium add-ons for a perfect stay</p>
          </div>
          {profile?.role === 'host' && (
            <Link href="/manage-add-ons">
              <Button variant="outline" className="border-emerald-600 text-emerald-600">Manage My Services</Button>
            </Link>
          )}
        </header>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          {['All', 'Transport', 'Guide', 'Photography', 'Food'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f.toLowerCase())}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${filter === f.toLowerCase()
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-white text-gray-600 hover:bg-emerald-50'
                }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin h-8 w-8 text-emerald-600" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.length > 0 ? filteredServices.map((service) => (
              <div key={service.id} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-lg transition-shadow border border-gray-100 flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
                    {getIcon(service.service_type)}
                  </div>
                  <span className="font-bold text-lg text-gray-900">PKR {Number(service.price).toLocaleString()}</span>
                </div>
                <h3 className="font-bold text-xl text-gray-900 mb-2">{service.service_type} Service</h3>
                <p className="text-gray-600 mb-6 flex-grow">{service.description}</p>
                <Button
                  onClick={() => handleAddToBooking(service.id)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  Add to Booking
                </Button>
              </div>
            )) : (
              <div className="col-span-full text-center py-10 bg-white rounded-xl border border-dashed border-gray-300">
                <p className="text-gray-500">No services found for this category.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AddOnsPage;
