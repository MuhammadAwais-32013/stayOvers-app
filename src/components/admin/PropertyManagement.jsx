"use client";


import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { Loader2, Trash2, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';

const PropertyManagement = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const { logAdminAction } = useAdminAuth();

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('properties').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setProperties(data || []);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const { error } = await supabase.from('properties').update({ status }).eq('id', id);
      if (error) throw error;
      setProperties(properties.map(p => p.id === id ? { ...p, status } : p));
      logAdminAction('update_property_status', 'properties', id, { status });
      toast({ title: 'Property Updated' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  const deleteProperty = async (id) => {
    if (!window.confirm("Delete this property permanently?")) return;
    try {
      const { error } = await supabase.from('properties').delete().eq('id', id);
      if (error) throw error;
      setProperties(properties.filter(p => p.id !== id));
      logAdminAction('delete_property', 'properties', id);
      toast({ title: 'Property Deleted' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100">
        <h2 className="text-xl font-bold text-gray-900">Property Management</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-500 font-medium">
            <tr>
              <th className="px-6 py-4">Property</th>
              <th className="px-6 py-4">Location</th>
              <th className="px-6 py-4">Price/Night</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="5" className="p-8 text-center"><Loader2 className="animate-spin h-6 w-6 mx-auto text-emerald-600" /></td></tr>
            ) : properties.map((property) => (
              <tr key={property.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900">{property.title}</td>
                <td className="px-6 py-4 text-gray-600">{property.location}</td>
                <td className="px-6 py-4 font-medium text-emerald-600">PKR {property.price_per_night}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-semibold uppercase ${property.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                      property.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-amber-100 text-amber-700'
                    }`}>
                    {property.status || 'pending'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2 flex justify-end">
                  {property.status === 'pending' && (
                    <>
                      <Button title="Approve Property" size="icon" variant="ghost" onClick={() => updateStatus(property.id, 'approved')} className="text-emerald-600 hover:bg-emerald-50 h-8 w-8">
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button title="Reject Property" size="icon" variant="ghost" onClick={() => updateStatus(property.id, 'rejected')} className="text-red-600 hover:bg-red-50 h-8 w-8">
                        <X className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                  {property.status === 'approved' && (
                    <Button title="Revoke Approval" size="icon" variant="ghost" onClick={() => updateStatus(property.id, 'pending')} className="text-amber-600 hover:bg-amber-50 h-8 w-8">
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                  {property.status === 'rejected' && (
                    <Button title="Approve Property" size="icon" variant="ghost" onClick={() => updateStatus(property.id, 'approved')} className="text-emerald-600 hover:bg-emerald-50 h-8 w-8">
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                  <Button title="Delete Permanently" size="icon" variant="ghost" onClick={() => deleteProperty(property.id)} className="text-slate-400 hover:text-red-600 hover:bg-red-50 h-8 w-8 ml-2">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PropertyManagement;
