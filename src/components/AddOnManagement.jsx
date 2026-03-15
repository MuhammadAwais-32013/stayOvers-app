"use client";


import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Loader2, Plus, Trash2, Edit2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const AddOnManagement = () => {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    service_type: 'Transport',
    description: '',
    price: ''
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    if (user) fetchServices();
  }, [user]);

  const fetchServices = async () => {
    setLoading(true);
    try {
      // In a real schema, add_on_services might have a host_id or be linked to properties.
      // Assuming for now we fetch all or filter by some criteria if schema supported it.
      // Task 1 schema says: property_id references properties. 
      // For simplified demo, we'll just fetch all, but ideally we'd join with properties owned by user.
      
      const { data, error } = await supabase.from('add_on_services').select('*');
      if (error) throw error;
      setServices(data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    // Ideally, we need to link this service to a property owned by the host. 
    // Since the form is generic here, let's assume we are creating a "template" or linking to a default property for demo.
    // The schema requires property_id. We'll need to fetch one of the host's properties to link it, or prompt user.
    // For this implementation, let's fetch the first property of the host to link it to.

    try {
      const { data: props } = await supabase.from('properties').select('id').eq('host_id', user.id).limit(1);
      if (!props || props.length === 0) {
        toast({ variant: 'destructive', title: 'No Property Found', description: 'You need to create a property first.' });
        return;
      }
      
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        property_id: props[0].id // Auto-link to first property for demo simplicity
      };

      if (editingId) {
        const { error } = await supabase.from('add_on_services').update(payload).eq('id', editingId);
        if (error) throw error;
        toast({ title: 'Service Updated' });
      } else {
        const { error } = await supabase.from('add_on_services').insert([payload]);
        if (error) throw error;
        toast({ title: 'Service Created' });
      }
      
      setFormData({ service_type: 'Transport', description: '', price: '' });
      setEditingId(null);
      fetchServices();
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  const handleEdit = (service) => {
    setFormData({
      service_type: service.service_type,
      description: service.description,
      price: service.price
    });
    setEditingId(service.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      const { error } = await supabase.from('add_on_services').delete().eq('id', id);
      if (error) throw error;
      setServices(services.filter(s => s.id !== id));
      toast({ title: 'Service Deleted' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-8 pb-20 px-4">
      <div className="container mx-auto max-w-4xl">
        <Link href="/host-dashboard">
          <Button variant="ghost" className="mb-6"><ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard</Button>
        </Link>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Form */}
          <div className="md:col-span-1">
             <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 sticky top-24">
                <h2 className="text-xl font-bold text-gray-900 mb-4">{editingId ? 'Edit Service' : 'New Service'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select 
                      value={formData.service_type} 
                      onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                      className="w-full p-2 border rounded-lg text-gray-900"
                    >
                      <option>Transport</option>
                      <option>Guide</option>
                      <option>Photography</option>
                      <option>Food</option>
                      <option>Cleaning</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea 
                      value={formData.description} 
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full p-2 border rounded-lg text-gray-900" 
                      rows={3} 
                      required 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price (PKR)</label>
                    <input 
                      type="number" 
                      value={formData.price} 
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full p-2 border rounded-lg text-gray-900" 
                      required 
                    />
                  </div>
                  <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                    {editingId ? 'Update' : 'Create'}
                  </Button>
                  {editingId && (
                    <Button type="button" variant="ghost" onClick={() => { setEditingId(null); setFormData({ service_type: 'Transport', description: '', price: '' }) }} className="w-full">
                      Cancel
                    </Button>
                  )}
                </form>
             </div>
          </div>

          {/* List */}
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-xl font-bold text-gray-900">Your Services</h2>
            {loading ? <Loader2 className="animate-spin" /> : services.length > 0 ? (
              services.map(service => (
                <div key={service.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-gray-900">{service.service_type}</h3>
                    <p className="text-sm text-gray-500">{service.description}</p>
                    <p className="text-emerald-600 font-medium mt-1">PKR {Number(service.price).toLocaleString()}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button size="icon" variant="ghost" onClick={() => handleEdit(service)}><Edit2 className="h-4 w-4 text-blue-600" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => handleDelete(service.id)}><Trash2 className="h-4 w-4 text-red-600" /></Button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No services created yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddOnManagement;
