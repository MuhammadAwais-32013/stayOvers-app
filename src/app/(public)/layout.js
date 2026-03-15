'use client';

import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function PublicLayout({ children }) {
    const pathname = usePathname();
    const { profile, isAuthenticated } = useAuth();

    // Hide public chrome for hosts (they use HostPortal sidebar)
    const isHost = isAuthenticated && profile?.user_type === 'host';
    const isHostRoute = ['/host-dashboard', '/manage-property', '/profile'].some(r => pathname.startsWith(r));
    const hideChrome = isHost && isHostRoute;

    return (
        <>
            {!hideChrome && <Header />}
            <main>{children}</main>
            {!hideChrome && <Footer />}
        </>
    );
}
