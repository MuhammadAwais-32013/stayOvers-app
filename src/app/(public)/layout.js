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
    const hostRoutes = ['/host-dashboard', '/manage-property', '/profile'];

    // Check if current path exact-matches or is a sub-route of a host route
    const isHostRoute = hostRoutes.some(r => pathname === r || pathname.startsWith(`${r}/`));

    // BUT profile is also a host route. We hide chrome ONLY when a host is ON a host route.
    // When they are on '/', isHostRoute is false, so hideChrome is false -> they see the header!
    const hideChrome = isHost && isHostRoute;

    return (
        <>
            {!hideChrome && <Header />}
            <main>{children}</main>
            {!hideChrome && <Footer />}
        </>
    );
}
