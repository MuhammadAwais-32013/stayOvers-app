"use client";


import React, { useEffect } from 'react';
import { redirect } from 'next/navigation';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import AdminLayout from './AdminLayout';
import { supabase } from '@/lib/customSupabaseClient';

const AdminProtectedRoute = ({ children }) => {
  const { user, isAdmin, loading, logout } = useAuth();
  const location = usePathname();

  useEffect(() => {
    const validateAdminSession = async () => {
      if (!loading && user) {
        // 1. Check if session is valid at Supabase level
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error || !session) {
           console.warn("AdminProtectedRoute: Session invalid, forcing logout.");
           await logout();
           return;
        }

        // 2. Check if user is still admin
        if (!isAdmin) {
           toast({
            variant: "destructive",
            title: "Access Denied",
            description: "Admin privileges required to view this page.",
          });
        }
      }
    };

    validateAdminSession();
  }, [user, isAdmin, loading, logout]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <Loader2 className="h-12 w-12 animate-spin text-emerald-500" />
      </div>
    );
  }

  // If not logged in, redirect to Home page (/)
  if (!user) {
    return <Navigate to="/" replace />;
  }

  // If logged in but not admin, redirect to Home page (/)
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  // Wrap children in AdminLayout for sidebar consistency
  return <AdminLayout>{children}</AdminLayout>;
};

export default AdminProtectedRoute;
