"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, Lock, Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { toast } from '@/components/ui/use-toast';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signIn } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!email || !password) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter both email and password"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await signIn(email, password);

      if (result.error) {
        toast({
          variant: "destructive",
          title: "Login Failed",
          description: result.error.message || "An unexpected error occurred."
        });
      } else {
        // Success
        const { data: { session } } = await supabase.auth.getSession();
        const userId = session?.user?.id;

        // Check the users table for admin status and account status
        let isAdmin = false;
        let userType = 'guest';
        let userStatus = 'active';
        if (userId) {
          const { data: userData } = await supabase
            .from('users')
            .select('is_admin, user_type, status')
            .eq('id', userId)
            .single();
          isAdmin = userData?.is_admin || false;
          userType = userData?.user_type || 'guest';
          userStatus = userData?.status || 'active';
        }

        // Block deleted or suspended users
        if (userStatus === 'deleted' || userStatus === 'suspended') {
          await supabase.auth.signOut();
          toast({
            variant: "destructive",
            title: "Account Unavailable",
            description: userStatus === 'deleted'
              ? "This account has been removed. Please contact support."
              : "Your account is suspended. Please contact support."
          });
          setIsSubmitting(false);
          return;
        }

        toast({
          title: "Welcome back!",
          description: "Signed in successfully.",
          className: "bg-emerald-50 border-emerald-200 text-emerald-900"
        });

        setTimeout(() => {
          if (isAdmin) {
            router.push('/admin/dashboard');
          } else if (userType === 'host') {
            router.push('/host-dashboard');
          } else {
            router.push('/guest-dashboard');
          }
        }, 1000);
      }
    } catch (error) {
      console.error("Login page error:", error);
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error.message || "An unexpected error occurred."
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <Link href="/" className="inline-flex items-center text-sm text-gray-600 hover:text-emerald-600 mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl p-8"
        >
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
            <p className="text-gray-600">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-gray-900"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-gray-700">Password</label>
                <Link href="/forgot-password" className="text-xs text-emerald-600 hover:text-emerald-700 font-medium">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-gray-900"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-6 text-lg rounded-xl"
            >
              {isSubmitting ? <Loader2 className="animate-spin h-5 w-5" /> : 'Sign In'}
            </Button>

            <p className="text-center text-sm text-gray-600">
              Don't have an account?{' '}
              <Link href="/signup" className="font-semibold text-emerald-600 hover:text-emerald-700">
                Sign Up
              </Link>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
