"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard, Home, Calendar, Plus,
    LogOut, ChevronLeft, ChevronRight,
    Menu, X, Building2, User, ExternalLink
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const HostSidebar = () => {
    const { profile, signOut } = useAuth();
    const location = usePathname();
    const router = useRouter();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = async () => {
        await signOut();
        router.push('/login');
    };

    const navItems = [
        { path: '/host-dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/host-dashboard/bookings', label: 'Bookings', icon: Calendar },
        { path: '/manage-property/new', label: 'Add Property', icon: Plus },
        { path: '/profile', label: 'Profile', icon: User },
        { path: '/', label: 'Home', icon: ExternalLink, external: true },
    ];

    const SidebarContent = () => (
        <div className="flex flex-col h-full bg-slate-900 text-white shadow-xl border-r border-slate-800">
            <div className={`p-4 flex items-center ${collapsed ? 'justify-center' : 'justify-between'} border-b border-slate-800 h-16`}>
                {!collapsed && (
                    <div className="flex items-center space-x-2">
                        <Building2 className="h-6 w-6 text-emerald-400" />
                        <span className="font-bold text-lg tracking-tight">Host<span className="text-emerald-400">Portal</span></span>
                    </div>
                )}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="hidden md:block p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                >
                    {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                </button>
                <button
                    onClick={() => setMobileOpen(false)}
                    className="md:hidden p-1 hover:bg-slate-800 rounded"
                >
                    <X size={20} />
                </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-6 space-y-1 px-3">
                {navItems.map((item) => {
                    const isActive = location === item.path;
                    return (
                        <Link
                            key={item.path}
                            href={item.path}
                            target={item.external ? '_blank' : undefined}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center p-3 rounded-lg transition-all duration-200 group relative ${isActive
                                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/50'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                }`}
                        >
                            <item.icon className={`h-5 w-5 shrink-0 transition-colors ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-white'} ${collapsed ? 'mx-auto' : 'mr-3'}`} />
                            {!collapsed && (
                                <span className="font-medium text-sm truncate">{item.label}</span>
                            )}
                            {isActive && !collapsed && (
                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white" />
                            )}
                            {collapsed && (
                                <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
                                    {item.label}
                                </div>
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-slate-800 bg-slate-900/50">
                <div className={`flex items-center ${collapsed ? 'justify-center' : 'space-x-3'} mb-4`}>
                    {profile?.profile_photo ? (
                        <img src={profile.profile_photo} alt="Host" className="h-9 w-9 rounded-full object-cover border-2 border-emerald-600" />
                    ) : (
                        <div className="h-9 w-9 rounded-full bg-emerald-600 flex items-center justify-center text-sm font-bold text-white">
                            {profile?.name?.[0]?.toUpperCase() || 'H'}
                        </div>
                    )}
                    {!collapsed && (
                        <div className="overflow-hidden">
                            <p className="text-sm font-medium text-white truncate">{profile?.name || 'Host'}</p>
                            <p className="text-xs text-slate-500 truncate">Host Account</p>
                        </div>
                    )}
                </div>
                <button
                    onClick={handleLogout}
                    className={`flex items-center w-full p-2.5 text-red-400 hover:bg-red-950/30 hover:text-red-300 rounded-lg transition-colors cursor-pointer ${collapsed ? 'justify-center' : ''}`}
                >
                    <LogOut size={18} className={collapsed ? '' : 'mr-3'} />
                    {!collapsed && <span className="text-sm font-medium">Log Out</span>}
                </button>
            </div>
        </div>
    );

    return (
        <>
            {/* Mobile Trigger */}
            <div className="md:hidden fixed top-0 left-0 w-full bg-slate-900 z-40 p-4 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center space-x-2">
                    <Building2 className="h-6 w-6 text-emerald-400" />
                    <span className="font-bold text-lg text-white">HostPortal</span>
                </div>
                <button
                    onClick={() => setMobileOpen(true)}
                    className="p-2 text-white hover:bg-slate-800 rounded-lg"
                >
                    <Menu size={24} />
                </button>
            </div>

            {/* Sidebar Desktop */}
            <div className={`hidden md:block fixed inset-y-0 left-0 z-30 transition-all duration-300 ease-in-out bg-slate-900 ${collapsed ? 'w-20' : 'w-64'}`}>
                <SidebarContent />
            </div>

            {/* Sidebar Mobile */}
            <AnimatePresence>
                {mobileOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.5 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setMobileOpen(false)}
                            className="fixed inset-0 bg-black/80 z-40 md:hidden backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="fixed inset-y-0 left-0 w-64 z-50 md:hidden h-full"
                        >
                            <SidebarContent />
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};

export default HostSidebar;
