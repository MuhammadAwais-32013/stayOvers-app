"use client";


import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Loader2, ArrowLeft, Home, CheckCircle2, AlertCircle, Phone, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { toast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

const SignupPage = () => {
  const COUNTRY_CODES = [
    { code: '+92', label: '🇵🇰 +92 (Pakistan)' },
    { code: '+1', label: '🇺🇸 +1 (USA)' },
    { code: '+44', label: '🇬🇧 +44 (UK)' },
    { code: '+971', label: '🇦🇪 +971 (UAE)' },
    { code: '+966', label: '🇸🇦 +966 (Saudi Arabia)' },
    { code: '+49', label: '🇩🇪 +49 (Germany)' },
    { code: '+61', label: '🇦🇺 +61 (Australia)' },
    { code: '+81', label: '🇯🇵 +81 (Japan)' },
    { code: '+86', label: '🇨🇳 +86 (China)' },
    { code: '+91', label: '🇮🇳 +91 (India)' },
  ];

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    userType: '',
    cnic: '',
    phoneCountryCode: '+92',
    phone: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const errorRef = useRef(null);
  const { signUp } = useAuth();
  const router = useRouter();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errorMsg) setErrorMsg(''); // Clear error on type
  };

  const handleRoleSelect = (role) => {
    setFormData({ ...formData, userType: role });
    if (errorMsg) setErrorMsg('');
  };

  const [showSuccess, setShowSuccess] = useState(false);

  const validateForm = () => {
    if (!formData.name.trim()) return "Full Name is required.";
    if (!formData.email.trim()) return "Email is required.";
    if (!/\S+@\S+\.\S+/.test(formData.email)) return "Please enter a valid email address.";
    if (!formData.password) return "Password is required.";
    if (formData.password.length < 6) return "Password must be at least 6 characters.";
    if (formData.password !== formData.confirmPassword) return "Passwords do not match.";
    if (!formData.userType) return "Please select a role (Guest or Host).";
    if (!formData.cnic) return "CNIC is required.";
    if (!/^\d{13}$/.test(formData.cnic)) return "CNIC must be exactly 13 numeric digits.";
    if (formData.phone && !/^\d{10}$/.test(formData.phone)) return "Phone number must be exactly 10 numeric digits.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const validationError = validateForm();
    if (validationError) {
      setErrorMsg(validationError);
      setTimeout(() => errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await signUp(
        formData.email,
        formData.password,
        {
          data: {
            user_type: formData.userType,
            name: formData.name,
            'CNIC': formData.cnic ? parseInt(formData.cnic) : null,
            phone: formData.phone ? parseInt(`${formData.phoneCountryCode.replace('+', '')}${formData.phone}`) : null
          }
        }
      );

      if (result.error) {
        setErrorMsg(result.error.message || "Signup failed. Please try again.");
      } else {
        // After signup, update the users table with CNIC and phone
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user?.id) {
          const updateData = {};
          if (formData.cnic) updateData['CNIC'] = parseInt(formData.cnic);
          if (formData.phone) updateData.phone = parseInt(`${formData.phoneCountryCode.replace('+', '')}${formData.phone}`);
          if (Object.keys(updateData).length > 0) {
            await supabase.from('users').update(updateData).eq('id', session.user.id);
          }
        }

        // Sign out after signup so user goes to login
        await supabase.auth.signOut();

        // Show success popup
        setShowSuccess(true);

        // Redirect to login page after 2 seconds
        setTimeout(() => {
          router.push('/login');
        }, 2000);
      }
    } catch (error) {
      console.error("Signup page unexpected error:", error);
      setErrorMsg("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      {/* Success Popup */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl text-center"
          >
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Account Created!</h3>
            <p className="text-gray-600 mb-1">Welcome, {formData.name}!</p>
            <p className="text-sm text-gray-500">Redirecting to login page...</p>
          </motion.div>
        </div>
      )}

      <div className="max-w-md w-full my-8">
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
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h2>
            <p className="text-gray-600">Join Stayovers today</p>
          </div>

          {errorMsg && (
            <motion.div
              ref={errorRef}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 text-red-700 text-sm"
            >
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Role Selection */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700 block">I am a...</label>
              <div className="grid grid-cols-2 gap-4">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleRoleSelect('guest')}
                  className={cn(
                    "relative flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-200 space-y-2 cursor-pointer outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2",
                    formData.userType === 'guest'
                      ? "border-emerald-600 bg-emerald-50/50 text-emerald-900 shadow-sm"
                      : "border-gray-200 bg-white hover:border-emerald-200 text-gray-600 hover:bg-gray-50"
                  )}
                >
                  {formData.userType === 'guest' && (
                    <div className="absolute top-2 right-2 text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                  )}
                  <User className={cn("h-8 w-8", formData.userType === 'guest' ? "text-emerald-600" : "text-gray-400")} />
                  <span className="font-semibold text-sm">Guest</span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleRoleSelect('host')}
                  className={cn(
                    "relative flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-200 space-y-2 cursor-pointer outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2",
                    formData.userType === 'host'
                      ? "border-emerald-600 bg-emerald-50/50 text-emerald-900 shadow-sm"
                      : "border-gray-200 bg-white hover:border-emerald-200 text-gray-600 hover:bg-gray-50"
                  )}
                >
                  {formData.userType === 'host' && (
                    <div className="absolute top-2 right-2 text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                  )}
                  <Home className={cn("h-8 w-8", formData.userType === 'host' ? "text-emerald-600" : "text-gray-400")} />
                  <span className="font-semibold text-sm">Host</span>
                </motion.button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Full Name <span className='text-red-500'>*</span></label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900 transition-all placeholder:text-gray-400"
                    placeholder="John Doe"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Email Address <span className='text-red-500'>*</span></label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900 transition-all placeholder:text-gray-400"
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Password <span className='text-red-500'>*</span></label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900 transition-all placeholder:text-gray-400"
                    placeholder="At least 6 characters"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Confirm Password <span className='text-red-500'>*</span></label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    name="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900 transition-all placeholder:text-gray-400"
                    placeholder="Confirm your password"
                    required
                  />
                </div>
              </div>
            </div>

            {/* CNIC Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">CNIC <span className='text-red-500'>*</span></label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  name="cnic"
                  type="text"
                  inputMode="numeric"
                  maxLength={13}
                  value={formData.cnic}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 13);
                    setFormData({ ...formData, cnic: val });
                    if (errorMsg) setErrorMsg('');
                  }}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900 transition-all placeholder:text-gray-400"
                  placeholder="1234512345671"
                />
              </div>
              {formData.cnic && formData.cnic.length !== 13 && (
                <p className="text-xs text-amber-600">{13 - formData.cnic.length} more digit{13 - formData.cnic.length !== 1 ? 's' : ''} needed</p>
              )}
            </div>

            {/* Phone Number Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Phone Number <span className="text-gray-400 text-xs font-normal">(optional)</span></label>
              <div className="flex gap-2">
                <div className="relative">
                  <select
                    value={formData.phoneCountryCode}
                    onChange={(e) => setFormData({ ...formData, phoneCountryCode: e.target.value })}
                    className="h-full pl-3 pr-7 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900 transition-all text-sm appearance-none cursor-pointer"
                  >
                    {COUNTRY_CODES.map(({ code, label }) => (
                      <option key={code} value={code}>{label}</option>
                    ))}
                  </select>
                </div>
                <div className="relative flex-1">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    name="phone"
                    type="text"
                    inputMode="numeric"
                    value={formData.phone}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      setFormData({ ...formData, phone: val });
                      if (errorMsg) setErrorMsg('');
                    }}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900 transition-all placeholder:text-gray-400"
                    placeholder="3001234567"
                  />
                </div>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                "w-full py-6 text-lg rounded-xl mt-4 transition-all duration-300",
                isSubmitting ? "bg-emerald-400 cursor-not-allowed" : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg hover:shadow-emerald-200"
              )}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin h-5 w-5 mr-2" />
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </Button>

            <p className="text-center text-sm text-gray-600">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-emerald-600 hover:text-emerald-700 underline decoration-emerald-200 underline-offset-4">
                Sign In
              </Link>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default SignupPage;
