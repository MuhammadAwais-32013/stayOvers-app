"use client";


import React from 'react';
import AdminSidebar from './AdminSidebar';

const AdminLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50">
      <AdminSidebar />
      <main className="md:pl-64 transition-all duration-300 min-h-screen">
        <div className="container mx-auto p-4 md:p-8 pt-16 md:pt-8">
           {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
