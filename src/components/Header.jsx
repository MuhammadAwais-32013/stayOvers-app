'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Snowflake, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/components/ui/use-toast';

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, profile, signOut, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await signOut();
      setMobileMenuOpen(false);
      toast({ title: "Logged out", description: "You have been successfully logged out." });
      router.push('/');
    } catch (error) {
      console.error("Header: Logout failed", error);
      router.push('/');
    }
  };

  const handleListProperty = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);

    if (!isAuthenticated) {
      toast({
        title: "Sign In Required",
        description: "Sign-In as a Host to List a Property",
        variant: "default",
      });
      router.push('/login');
      return;
    }

    if (profile?.user_type === 'host') {
      router.push('/properties');
    } else {
      toast({
        title: "Access Denied",
        description: "You need to be a host to list a property",
        variant: "destructive",
      });
    }
  };

  const isActive = (path) => {
    return pathname === path ? 'text-emerald-600' : 'text-gray-700 hover:text-emerald-600';
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    // Only show Stays and Add-ons if NOT a host
    ...(profile?.user_type !== 'host' ? [
      { name: 'Stays', path: '/stays' },
      { name: 'Add-ons', path: '/add-ons' }
    ] : []),
    { name: 'Blogs', path: '/blogs' },
  ];

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 cursor-pointer group">
            <Snowflake className="h-8 w-8 text-emerald-600 transition-transform group-hover:rotate-12" />
            <span className="text-2xl font-bold text-gray-900 tracking-tight">Stayovers</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-6 xl:space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.path}
                className={`${isActive(link.path)} transition-colors font-medium text-sm xl:text-base`}
              >
                {link.name}
              </Link>
            ))}

            {(!isAuthenticated || profile?.user_type === 'host') && (
              <button
                onClick={handleListProperty}
                className="text-gray-700 hover:text-emerald-600 transition-colors font-medium text-sm xl:text-base bg-transparent border-none cursor-pointer"
              >
                List A Property
              </button>
            )}

            {isAuthenticated && (
              <Link
                href={profile?.user_type === 'host' ? "/host-dashboard" : profile?.is_admin ? "/admin/dashboard" : "/guest-dashboard"}
                className={`${isActive(profile?.user_type === 'host' ? "/host-dashboard" : "/guest-dashboard")} transition-colors font-medium text-sm xl:text-base`}
              >
                Dashboard
              </Link>
            )}
          </div>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <Link href="/profile" className="flex items-center space-x-2 cursor-pointer group">
                  {profile?.profile_photo ? (
                    <img src={profile.profile_photo} alt="Profile" className="h-8 w-8 rounded-full object-cover border-2 border-emerald-200 group-hover:border-emerald-400 transition-colors" />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-sm border-2 border-emerald-200 group-hover:border-emerald-400 transition-colors">
                      {(profile?.name || user?.email)?.[0]?.toUpperCase() || 'U'}
                    </div>
                  )}
                  <span className="text-sm font-medium text-gray-700 group-hover:text-emerald-600 transition-colors truncate max-w-[120px]">
                    {profile?.name || user?.email?.split('@')[0]}
                  </span>
                </Link>
                <Button
                  onClick={handleLogout}
                  variant="ghost"
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Log out
                </Button>
              </div>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" className="text-gray-700 hover:text-emerald-600 hover:bg-emerald-50">Log In</Button>
                </Link>
                <Link href="/signup">
                  <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200 shadow-md transition-transform hover:scale-105">Sign Up</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-gray-100 overflow-hidden"
            >
              <div className="py-4 space-y-4 px-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block ${isActive(link.path)} font-medium py-2 hover:bg-gray-50 rounded-md px-2`}
                  >
                    {link.name}
                  </Link>
                ))}

                {(!isAuthenticated || profile?.user_type === 'host') && (
                  <button
                    onClick={handleListProperty}
                    className="block text-left w-full text-gray-700 hover:text-emerald-600 font-medium py-2 hover:bg-gray-50 rounded-md px-2"
                  >
                    List A Property
                  </button>
                )}

                {isAuthenticated && (
                  <Link
                    href={profile?.user_type === 'host' ? "/host-dashboard" : "/guest-dashboard"}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block ${isActive(profile?.user_type === 'host' ? "/host-dashboard" : "/guest-dashboard")} font-medium py-2 hover:bg-gray-50 rounded-md px-2`}
                  >
                    Dashboard
                  </Link>
                )}

                <div className="pt-4 space-y-3 border-t border-gray-100 mt-4">
                  {isAuthenticated ? (
                    <>
                      <p className="text-sm text-gray-500 px-2">Signed in as {profile?.name || user?.email}</p>
                      <Link href="/profile" onClick={() => setMobileMenuOpen(false)}>
                        <Button variant="outline" className="w-full mb-2 text-emerald-600 border-emerald-200">Profile</Button>
                      </Link>
                      <Button onClick={handleLogout} variant="outline" className="w-full text-red-600 border-red-200">
                        Sign Out
                      </Button>
                    </>
                  ) : (
                    <>
                      <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                        <Button variant="outline" className="w-full mb-2">Log In</Button>
                      </Link>
                      <Link href="/signup" onClick={() => setMobileMenuOpen(false)}>
                        <Button className="w-full bg-emerald-600 text-white">Sign Up</Button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};

export default Header;
