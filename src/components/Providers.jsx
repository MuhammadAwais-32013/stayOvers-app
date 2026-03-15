'use client';

import { AuthProvider } from '@/contexts/AuthContext';
import { AdminAuthProvider } from '@/contexts/AdminAuthContext';
import { PropertyProvider } from '@/contexts/PropertyContext';
import { BookingProvider } from '@/contexts/BookingContext';
import { BlogProvider } from '@/contexts/BlogContext';
import { SavedPropertiesProvider } from '@/contexts/SavedPropertiesContext';
import { Toaster } from '@/components/ui/toaster';

export default function Providers({ children }) {
    return (
        <AuthProvider>
            <AdminAuthProvider>
                <PropertyProvider>
                    <BookingProvider>
                        <BlogProvider>
                            <SavedPropertiesProvider>
                                {children}
                                <Toaster />
                            </SavedPropertiesProvider>
                        </BlogProvider>
                    </BookingProvider>
                </PropertyProvider>
            </AdminAuthProvider>
        </AuthProvider>
    );
}
