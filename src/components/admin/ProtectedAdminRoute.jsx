"use client";


import React from 'react';
import { redirect } from 'next/navigation';
import { usePathname } from 'next/navigation';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { Loader2 } from 'lucide-react';
import AdminLayout from './AdminLayout';

const ProtectedAdminRoute = ({ children }) => {
  const { adminUser, loading } = useAdminAuth();
  const location = usePathname();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!adminUser) {
    return <Navigate to="/admin-login" state={{ from: location }} replace />;
  }

  return <AdminLayout>{children}</AdminLayout>;
};

export default ProtectedAdminRoute;
