"use client";


import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { toast } from '@/components/ui/use-toast';
import { useRouter } from 'next/navigation';

const AdminAuthContext = createContext();

export const useAdminAuth = () => useContext(AdminAuthContext);

export const AdminAuthProvider = ({ children }) => {
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAdminSession();
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        await verifyAdmin(session.user.id);
      } else {
        setAdminUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkAdminSession = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error("Admin session check error:", error);
        setAdminUser(null);
        setLoading(false);
        return;
      }

      if (session?.user) {
        await verifyAdmin(session.user.id);
      } else {
        setAdminUser(null);
        setLoading(false);
      }
    } catch (error) {
      console.error("Admin session check failed", error);
      setAdminUser(null);
      setLoading(false);
    }
  };

  const verifyAdmin = async (userId) => {
    try {
      // Strictly read-only verification. No inserts.
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .eq('is_admin', true)
        .single();

      if (error || !data) {
        setAdminUser(null);
      } else {
        setAdminUser(data);
      }
    } catch (error) {
      console.error("Admin verification failed", error);
      setAdminUser(null);
    } finally {
      setLoading(false);
    }
  };

  const adminLogin = async (email, password) => {
    setLoading(true);
    try {
      const { data: { user }, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      // Verify if user is admin
      const { data: adminData, error: adminError } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .eq('is_admin', true)
        .single();

      if (adminError || !adminData) {
        await supabase.auth.signOut();
        throw new Error("Unauthorized: Access restricted to administrators.");
      }

      setAdminUser(adminData);
      toast({ title: "Admin Access Granted", description: "Welcome to the dashboard." });
      return true;
    } catch (error) {
      toast({ variant: "destructive", title: "Login Failed", description: error.message });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const adminLogout = async () => {
    try {
      // Check session validity before logout
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
         console.log("AdminAuthContext: No active session found during logout. Clearing local state.");
         setAdminUser(null);
         router.push('/admin-login');
         return;
      }

      const { error } = await supabase.auth.signOut();
      
      if (error) {
         if (error.message && error.message.includes("User from sub claim in JWT does not exist")) {
            console.warn("AdminAuthContext: User invalid/deleted. Proceeding with local logout.");
         } else {
            console.error("Logout error", error);
         }
      }
      
      toast({ title: "Logged Out", description: "Securely signed out of admin panel." });
    } catch (error) {
      console.error("Logout exception", error);
    } finally {
      // Always clear state and redirect
      setAdminUser(null);
      router.push('/admin-login');
    }
  };

  const logAdminAction = async (action, targetTable, targetId, changes = {}) => {
    if (!adminUser) return;
    try {
      await supabase.from('admin_audit_logs').insert({
        admin_id: adminUser.id,
        action,
        target_table: targetTable,
        target_id: targetId,
        changes
      });
    } catch (error) {
      console.error("Failed to log admin action", error);
    }
  };

  return (
    <AdminAuthContext.Provider value={{ adminUser, isAdmin: !!adminUser, loading, adminLogin, adminLogout, logAdminAction }}>
      {children}
    </AdminAuthContext.Provider>
  );
};
