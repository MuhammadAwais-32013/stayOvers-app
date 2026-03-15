"use client";


import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Loader2, ArrowLeft, Upload, X } from 'lucide-react';

const PropertyManagement = () => {
  const { id } = useParams(); // id is 'new' or UUID
  const { user } = useAuth();
  const router = useRouter();
  const isEdit = id && id !== 'new';
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    category: 'Apartment',
    price_per_night: '',
    bedrooms: 1,
    bathrooms: 1,
    max_guests: 1,
    amenities: [],
    images: [], // array of strings (urls)
    rules: {},
    check_in_time: '14:00',
    check_out_time: '11:00'
  });
  const [amenityInput, setAmenityInput] = useState('');

  useEffect(() => {
    if (isEdit && user) {
      fetchProperty();
    }
  }, [id, user]);

  const fetchProperty = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('id', id)
        .single();
        
      if (error) throw error;
      if (data) {
        setFormData({
          ...data,
          amenities: Array.isArray(data.amenities) ? data.amenities : [],
          images: Array.isArray(data.images) ? data.images : []
        });
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to load property details.' });
      router.push('/host-dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddAmenity = () => {
    if (amenityInput.trim()) {
      setFormData(prev => ({ ...prev, amenities: [...prev.amenities, amenityInput.trim()] }));
      setAmenityInput('');
    }
  };

  const removeAmenity = (index) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter((_, i) => i !== index)
    }));
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    setLoading(true);
    try {
      const uploadedUrls = [];
      for (const file of files) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${user.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('property-images')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('property-images')
          .getPublicUrl(filePath);
          
        uploadedUrls.push(publicUrl);
      }
      
      setFormData(prev => ({ ...prev, images: [...prev.images, ...uploadedUrls] }));
      toast({ title: 'Success', description: 'Images uploaded successfully' });
    } catch (error) {
      console.error('Upload error:', error);
      toast({ variant: 'destructive', title: 'Upload Failed', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const removeImage = (index) => {
     setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const propertyData = {
        ...formData,
        host_id: user.id,
        price_per_night: parseFloat(formData.price_per_night),
        bedrooms: parseInt(formData.bedrooms),
        bathrooms: parseInt(formData.bathrooms),
        max_guests: parseInt(formData.max_guests)
      };

      let error;
      if (isEdit) {
        const { error: updateError } = await supabase
          .from('properties')
          .update(propertyData)
          .eq('id', id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('properties')
          .insert([propertyData]);
        error = insertError;
      }

      if (error) throw error;
      
      toast({ title: isEdit ? 'Property Updated' : 'Property Listed', description: 'Your changes have been saved.' });
      router.push('/host-dashboard');
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-8 pb-20 px-4">
      <div className="container mx-auto max-w-4xl">
        <Button variant="ghost" onClick={() => router.push('/host-dashboard')} className="mb-6 hover:bg-slate-200">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
        </Button>
        
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-100 bg-gray-50/50">
            <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit Property' : 'Add New Property'}</h1>
            <p className="text-gray-500">Fill in the details about your place</p>
          </div>
          
          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            {/* Basic Info */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Property Title</label>
                  <input required name="title" value={formData.title} onChange={handleChange} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900" placeholder="e.g. Cozy Cottage in Murree" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea required name="description" value={formData.description} onChange={handleChange} rows={4} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900" placeholder="Describe your property..." />
                </div>
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input required name="location" value={formData.location} onChange={handleChange} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900" placeholder="City, Area" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select name="category" value={formData.category} onChange={handleChange} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900">
                    <option>Apartment</option>
                    <option>Villa</option>
                    <option>Cabin</option>
                    <option>Houseboat</option>
                    <option>Glamping</option>
                    <option>Hotel Room</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Details */}
             <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Details & Pricing</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                 <div className="col-span-2 md:col-span-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price / Night (PKR)</label>
                  <input required type="number" name="price_per_night" value={formData.price_per_night} onChange={handleChange} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900" placeholder="0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bedrooms</label>
                  <input type="number" name="bedrooms" value={formData.bedrooms} onChange={handleChange} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900" min="0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bathrooms</label>
                  <input type="number" name="bathrooms" value={formData.bathrooms} onChange={handleChange} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900" min="0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Guests</label>
                  <input type="number" name="max_guests" value={formData.max_guests} onChange={handleChange} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900" min="1" />
                </div>
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Check-in Time</label>
                  <input type="time" name="check_in_time" value={formData.check_in_time} onChange={handleChange} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Check-out Time</label>
                  <input type="time" name="check_out_time" value={formData.check_out_time} onChange={handleChange} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900" />
                </div>
              </div>
            </div>

            {/* Amenities */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Amenities</h3>
              <div className="flex space-x-2">
                <input 
                  value={amenityInput} 
                  onChange={(e) => setAmenityInput(e.target.value)} 
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAmenity())}
                  className="flex-grow p-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900" 
                  placeholder="Type an amenity and press Enter or Add" 
                />
                <Button type="button" onClick={handleAddAmenity} className="bg-gray-800 text-white">Add</Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.amenities.map((amenity, index) => (
                  <span key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800">
                    {amenity}
                    <button type="button" onClick={() => removeAmenity(index)} className="ml-2 text-emerald-600 hover:text-emerald-900"><X className="h-3 w-3" /></button>
                  </span>
                ))}
                {formData.amenities.length === 0 && <span className="text-gray-500 text-sm">No amenities added yet.</span>}
              </div>
            </div>

            {/* Images */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Images</h3>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:bg-gray-50 transition-colors">
                <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" id="image-upload" />
                <label htmlFor="image-upload" className="cursor-pointer flex flex-col items-center">
                  <Upload className="h-10 w-10 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600 font-medium">Click to upload images</span>
                  <span className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB</span>
                </label>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                {formData.images.map((url, index) => (
                  <div key={index} className="relative group rounded-lg overflow-hidden h-32 border border-gray-200">
                    <img src={url} alt={`Property ${index}`} className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removeImage(index)} className="absolute top-1 right-1 bg-white/90 p-1 rounded-full text-red-600 opacity-0 group-hover:opacity-100 transition-opacity">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100 flex justify-end space-x-4">
              <Button type="button" variant="ghost" onClick={() => router.push('/host-dashboard')}>Cancel</Button>
              <Button type="submit" disabled={loading} className="bg-emerald-600 hover:bg-emerald-700 text-white min-w-[150px]">
                {loading ? <Loader2 className="animate-spin h-5 w-5" /> : (isEdit ? 'Update Property' : 'List Property')}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PropertyManagement;
