"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function HostBookingsRedirect() {
    const router = useRouter();

    useEffect(() => {
        router.push('/host-dashboard');
    }, [router]);

    return null;
}
