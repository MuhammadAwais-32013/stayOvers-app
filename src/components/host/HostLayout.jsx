"use client";

import React from 'react';
import HostSidebar from '@/components/host/HostSidebar';

const HostLayout = ({ children }) => {
    return (
        <div className="min-h-screen bg-slate-50">
            <HostSidebar />
            {/* Content offset matches sidebar width */}
            <div className="md:ml-64 transition-all duration-300 min-h-screen pt-16 md:pt-0">
                <main className="p-6 md:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default HostLayout;
