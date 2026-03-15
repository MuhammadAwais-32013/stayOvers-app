"use client";


import React from 'react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';

const AdminSettings = () => {
  const handleSave = () => {
    toast({ title: 'Settings Saved', description: 'System configuration updated successfully.' });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Platform Settings</h2>
      
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-6">
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">General Configuration</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Platform Name</label>
              <input type="text" defaultValue="Stayovers" className="w-full p-2 border rounded-lg bg-gray-50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Support Email</label>
              <input type="email" defaultValue="support@stayovers.com" className="w-full p-2 border rounded-lg bg-gray-50" />
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Commission Fee (%)</label>
              <input type="number" defaultValue="10" className="w-full p-2 border rounded-lg bg-gray-50" />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
           <Button onClick={handleSave} className="bg-emerald-600 text-white">Save Changes</Button>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
