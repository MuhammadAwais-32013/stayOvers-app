"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Loader2, Camera, Save, Lock, User, Phone, Mail, CreditCard, AtSign, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

const ProfileSettings = () => {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    display_name: '',
    user_nicename: '',
    user_login: '',
    profile_photo: ''
  });

  // Readonly fields
  const [readonlyData, setReadonlyData] = useState({
    email: '',
    CNIC: '',
    user_type: '',
    created_at: ''
  });

  useEffect(() => {
    if (user?.id) fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    setFetching(true);
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;

      if (data) {
        setFormData({
          name: data.name || '',
          phone: data.phone ? String(data.phone) : '',
          display_name: data.display_name || '',
          user_nicename: data.user_nicename || '',
          user_login: data.user_login || '',
          profile_photo: data.profile_photo || ''
        });
        setReadonlyData({
          email: data.email || '',
          CNIC: data.CNIC ? String(data.CNIC) : '',
          user_type: data.user_type || 'guest',
          created_at: data.created_at || ''
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Math.random()}.${fileExt}`;
      const filePath = `profiles/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('profile-photos')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('profile-photos')
        .getPublicUrl(filePath);

      setFormData(prev => ({ ...prev, profile_photo: publicUrl }));
      toast({ title: 'Photo Uploaded', description: "Don't forget to save your changes!" });
    } catch (error) {
      console.error('Upload error:', error);
      toast({ variant: 'destructive', title: 'Upload Failed', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updatePayload = {
        name: formData.name || null,
        phone: formData.phone ? parseInt(formData.phone) : null,
        display_name: formData.display_name || null,
        user_nicename: formData.user_nicename || null,
        user_login: formData.user_login || null,
        profile_photo: formData.profile_photo || null,
        updated_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('users')
        .update(updatePayload)
        .eq('id', user.id);

      if (error) throw error;

      toast({
        title: 'Profile Updated',
        description: 'Your profile has been saved successfully.',
        className: 'bg-emerald-50 border-emerald-200 text-emerald-900'
      });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message || 'Failed to update profile.' });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-8 pb-20 px-4">
      <div className="container mx-auto max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
          <p className="text-gray-500 mt-1">Manage your personal information</p>
        </div>

        <div className="space-y-6">
          {/* Profile Photo Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
          >
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative group">
                <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-emerald-50 bg-gray-100">
                  {formData.profile_photo ? (
                    <img src={formData.profile_photo} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-emerald-50 text-emerald-400">
                      <User className="h-12 w-12" />
                    </div>
                  )}
                </div>
                <label htmlFor="photo-upload" className="absolute bottom-0 right-0 p-2 bg-emerald-600 rounded-full text-white cursor-pointer hover:bg-emerald-700 shadow-md transition-colors">
                  <Camera className="h-4 w-4" />
                  <input id="photo-upload" type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{formData.name || 'Your Name'}</h2>
                <p className="text-gray-500 text-sm">{readonlyData.email}</p>
                <span className="inline-block mt-2 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium capitalize">
                  {readonlyData.user_type}
                </span>
                {readonlyData.created_at && (
                  <p className="text-xs text-gray-400 mt-1">
                    Member since {new Date(readonlyData.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
                  </p>
                )}
              </div>
            </div>
          </motion.div>

          {/* Readonly Info */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Lock className="h-5 w-5 text-gray-400" />
              Protected Information
            </h3>
            <p className="text-sm text-gray-500 mb-4">These fields cannot be changed for security reasons.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-500 mb-1">
                  <Mail className="h-3.5 w-3.5" /> Email Address
                </label>
                <input
                  disabled
                  value={readonlyData.email}
                  className="w-full p-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-500 mb-1">
                  <CreditCard className="h-3.5 w-3.5" /> CNIC
                </label>
                <input
                  disabled
                  value={readonlyData.CNIC}
                  className="w-full p-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>
          </motion.div>

          {/* Editable Fields */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-emerald-600" />
              Personal Information
            </h3>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-gray-900"
                    placeholder="Your full name"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1">
                    <Phone className="h-3.5 w-3.5" /> Phone Number
                  </label>
                  <input
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-gray-900"
                    placeholder="e.g. 923001234567"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
                  <input
                    name="display_name"
                    value={formData.display_name}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-gray-900"
                    placeholder="Name shown publicly"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nickname</label>
                  <input
                    name="user_nicename"
                    value={formData.user_nicename}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-gray-900"
                    placeholder="Your nickname"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1">
                    <AtSign className="h-3.5 w-3.5" /> Username
                  </label>
                  <input
                    name="user_login"
                    value={formData.user_login}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-gray-900"
                    placeholder="Choose a username"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <Button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-6 text-lg cursor-pointer">
                  {loading ? <Loader2 className="animate-spin h-5 w-5" /> : (
                    <span className="flex items-center">
                      <Save className="h-5 w-5 mr-2" /> Save Changes
                    </span>
                  )}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
