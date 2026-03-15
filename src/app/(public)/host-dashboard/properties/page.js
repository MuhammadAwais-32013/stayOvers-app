"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// For now, these routes just redirect back to the main host dashboard 
// where both properties and bookings are already displayed elegantly.
export default function HostPropertiesRedirect() {
    const router = useRouter();

    useEffect(() => {
        router.push('/host-dashboard');
    }, [router]);

    return null;
}
