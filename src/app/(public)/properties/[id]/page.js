'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import {
    ArrowLeft, Star, MapPin, Bed, Bath, Users, Calendar,
    CheckCircle2, Loader2, Wifi, Car, UtensilsCrossed,
    Waves, Shield, Clock, ChevronLeft, ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function PropertyDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const { user, profile } = useAuth();

    const [property, setProperty] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentImg, setCurrentImg] = useState(0);

    // Booking state
    const [showBooking, setShowBooking] = useState(false);
    const [bookingData, setBookingData] = useState({ checkIn: '', checkOut: '', guests: 1 });
    const [booking, setBooking] = useState(false);
    const [bookingSuccess, setBookingSuccess] = useState(false);

    useEffect(() => {
        if (id) fetchProperty();
    }, [id]);

    const fetchProperty = async () => {
        try {
            const { data, error } = await supabase
                .from('properties')
                .select('*')
                .eq('id', id)
                .maybeSingle();

            if (error) {
                console.error('Property fetch error:', error.message, error.details);
                throw error;
            }
            if (!data) {
                setLoading(false);
                return;
            }

            // Fetch host info separately to avoid RLS issues on joined queries
            let hostData = null;
            if (data.host_id) {
                const { data: host } = await supabase
                    .from('users')
                    .select('name, email')
                    .eq('id', data.host_id)
                    .maybeSingle();
                hostData = host;
            }

            setProperty({ ...data, host: hostData });
        } catch (error) {
            console.error('Error fetching property:', error?.message || error);
        } finally {
            setLoading(false);
        }
    };

    const images = property?.images && Array.isArray(property.images) && property.images.length > 0
        ? property.images
        : ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800'];

    const calculateTotal = () => {
        if (!bookingData.checkIn || !bookingData.checkOut) return 0;
        const days = Math.ceil(
            (new Date(bookingData.checkOut) - new Date(bookingData.checkIn)) / (1000 * 60 * 60 * 24)
        );
        return days > 0 ? days * Number(property?.price_per_night || 0) : 0;
    };

    const handleBooking = async () => {
        if (!user) {
            router.push('/login');
            return;
        }
        if (!bookingData.checkIn || !bookingData.checkOut) return;

        const nights = Math.ceil(
            (new Date(bookingData.checkOut) - new Date(bookingData.checkIn)) / (1000 * 60 * 60 * 24)
        );
        if (nights <= 0) return;

        setBooking(true);
        try {
            const { error } = await supabase.from('bookings').insert([{
                property_id: property.id,
                guest_id: user.id,
                check_in_date: bookingData.checkIn,
                check_out_date: bookingData.checkOut,
                guests: bookingData.guests,
                total_price: nights * Number(property.price_per_night),
                status: 'pending'
            }]);
            if (error) throw error;
            setBookingSuccess(true);
        } catch (error) {
            console.error('Booking error:', error);
        } finally {
            setBooking(false);
        }
    };

    const amenityIcons = {
        wifi: Wifi, parking: Car, kitchen: UtensilsCrossed,
        pool: Waves, security: Shield
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="h-8 w-8 animate-spin text-emerald-600" /></div>;
    }

    if (!property) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
                <p className="text-gray-500 text-lg mb-4">Property not found.</p>
                <Link href="/stays" className="text-emerald-600 font-medium flex items-center gap-2 hover:underline">
                    <ArrowLeft className="h-4 w-4" /> Back to Stays
                </Link>
            </div>
        );
    }

    const total = calculateTotal();

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Booking Success Popup */}
            {bookingSuccess && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl text-center"
                    >
                        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Booking Confirmed!</h3>
                        <p className="text-gray-600 mb-1">Your stay at <strong>{property.title}</strong> is booked.</p>
                        <p className="text-sm text-gray-500 mb-6">Status: Pending host approval</p>
                        <div className="flex gap-3">
                            <Button variant="outline" className="flex-1" onClick={() => router.push('/guest-dashboard')}>
                                My Bookings
                            </Button>
                            <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => router.push('/stays')}>
                                Browse More
                            </Button>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Image Gallery */}
            <div className="relative w-full h-72 md:h-[28rem] overflow-hidden bg-gray-200">
                <img
                    src={images[currentImg]}
                    alt={property.title}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

                {images.length > 1 && (
                    <>
                        <button onClick={() => setCurrentImg((currentImg - 1 + images.length) % images.length)}
                            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white shadow-lg">
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button onClick={() => setCurrentImg((currentImg + 1) % images.length)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white shadow-lg">
                            <ChevronRight className="h-5 w-5" />
                        </button>
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                            {images.map((_, i) => (
                                <button key={i} onClick={() => setCurrentImg(i)}
                                    className={`h-2 rounded-full transition-all ${i === currentImg ? 'w-6 bg-white' : 'w-2 bg-white/50'}`} />
                            ))}
                        </div>
                    </>
                )}
            </div>

            <div className="container mx-auto px-4 py-8 max-w-5xl">
                {/* Back Button */}
                <button onClick={() => router.push('/stays')}
                    className="flex items-center gap-2 text-emerald-600 font-medium mb-6 hover:text-emerald-700 group">
                    <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Stays
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left: Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Title & Rating */}
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
                                    {property.category || 'Stay'}
                                </span>
                                {property.status === 'approved' && (
                                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">Verified</span>
                                )}
                            </div>
                            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{property.title}</h1>
                            <div className="flex flex-wrap items-center gap-4 text-gray-500">
                                <div className="flex items-center gap-1">
                                    <MapPin className="h-4 w-4 text-emerald-500" />
                                    <span>{property.location}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                    <span className="font-medium text-gray-700">{property.rating || 'New'}</span>
                                    <span>({property.reviews_count || 0} reviews)</span>
                                </div>
                            </div>
                        </div>

                        {/* Key Details */}
                        <div className="grid grid-cols-3 gap-4">
                            <div className="bg-white p-4 rounded-xl border border-gray-100 text-center">
                                <Bed className="h-6 w-6 text-emerald-600 mx-auto mb-1" />
                                <p className="font-bold text-gray-900">{property.bedrooms}</p>
                                <p className="text-sm text-gray-500">Bedrooms</p>
                            </div>
                            <div className="bg-white p-4 rounded-xl border border-gray-100 text-center">
                                <Bath className="h-6 w-6 text-emerald-600 mx-auto mb-1" />
                                <p className="font-bold text-gray-900">{property.bathrooms}</p>
                                <p className="text-sm text-gray-500">Bathrooms</p>
                            </div>
                            <div className="bg-white p-4 rounded-xl border border-gray-100 text-center">
                                <Users className="h-6 w-6 text-emerald-600 mx-auto mb-1" />
                                <p className="font-bold text-gray-900">{property.max_guests}</p>
                                <p className="text-sm text-gray-500">Max Guests</p>
                            </div>
                        </div>

                        {/* Description */}
                        {property.description && (
                            <div className="bg-white rounded-xl p-6 border border-gray-100">
                                <h2 className="text-lg font-bold text-gray-900 mb-3">About this place</h2>
                                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{property.description}</p>
                            </div>
                        )}

                        {/* Amenities */}
                        {property.amenities && Array.isArray(property.amenities) && property.amenities.length > 0 && (
                            <div className="bg-white rounded-xl p-6 border border-gray-100">
                                <h2 className="text-lg font-bold text-gray-900 mb-4">Amenities</h2>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {property.amenities.map((amenity, i) => {
                                        const name = typeof amenity === 'string' ? amenity : amenity.name || amenity;
                                        return (
                                            <div key={i} className="flex items-center gap-2 text-gray-700">
                                                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                                <span className="capitalize">{name}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Rules */}
                        {property.rules && Array.isArray(property.rules) && property.rules.length > 0 && (
                            <div className="bg-white rounded-xl p-6 border border-gray-100">
                                <h2 className="text-lg font-bold text-gray-900 mb-4">House Rules</h2>
                                <ul className="space-y-2">
                                    {property.rules.map((rule, i) => (
                                        <li key={i} className="flex items-start gap-2 text-gray-600">
                                            <Shield className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                                            <span>{typeof rule === 'string' ? rule : rule.name || rule}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Check-in/out Times */}
                        {(property.check_in_time || property.check_out_time) && (
                            <div className="bg-white rounded-xl p-6 border border-gray-100">
                                <h2 className="text-lg font-bold text-gray-900 mb-3">Timing</h2>
                                <div className="flex gap-8">
                                    {property.check_in_time && (
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <Clock className="h-4 w-4 text-emerald-500" />
                                            <span>Check-in: <strong>{property.check_in_time}</strong></span>
                                        </div>
                                    )}
                                    {property.check_out_time && (
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <Clock className="h-4 w-4 text-red-500" />
                                            <span>Check-out: <strong>{property.check_out_time}</strong></span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Host Info */}
                        {property.host && (
                            <div className="bg-white rounded-xl p-6 border border-gray-100">
                                <h2 className="text-lg font-bold text-gray-900 mb-3">Hosted by</h2>
                                <div className="flex items-center gap-3">
                                    <div className="h-12 w-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-bold text-lg">
                                        {property.host.name?.[0]?.toUpperCase() || 'H'}
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900">{property.host.name}</p>
                                        <p className="text-sm text-gray-500">{property.host.email}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right: Booking Card */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-lg sticky top-24">
                            <div className="mb-4">
                                <span className="text-3xl font-bold text-emerald-700">PKR {Number(property.price_per_night).toLocaleString()}</span>
                                <span className="text-gray-500"> / night</span>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-700 block mb-1">Check-in</label>
                                    <input
                                        type="date"
                                        value={bookingData.checkIn}
                                        min={new Date().toISOString().split('T')[0]}
                                        onChange={(e) => setBookingData({ ...bookingData, checkIn: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-700 block mb-1">Check-out</label>
                                    <input
                                        type="date"
                                        value={bookingData.checkOut}
                                        min={bookingData.checkIn || new Date().toISOString().split('T')[0]}
                                        onChange={(e) => setBookingData({ ...bookingData, checkOut: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-700 block mb-1">Guests</label>
                                    <select
                                        value={bookingData.guests}
                                        onChange={(e) => setBookingData({ ...bookingData, guests: parseInt(e.target.value) })}
                                        className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                                    >
                                        {[...Array(property.max_guests || 1)].map((_, i) => (
                                            <option key={i + 1} value={i + 1}>{i + 1} {i === 0 ? 'Guest' : 'Guests'}</option>
                                        ))}
                                    </select>
                                </div>

                                {total > 0 && (
                                    <div className="pt-4 border-t border-gray-100 space-y-2">
                                        <div className="flex justify-between text-sm text-gray-600">
                                            <span>PKR {Number(property.price_per_night).toLocaleString()} × {Math.ceil(
                                                (new Date(bookingData.checkOut) - new Date(bookingData.checkIn)) / (1000 * 60 * 60 * 24)
                                            )} nights</span>
                                            <span>PKR {total.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-100">
                                            <span>Total</span>
                                            <span className="text-emerald-700">PKR {total.toLocaleString()}</span>
                                        </div>
                                    </div>
                                )}

                                <Button
                                    onClick={handleBooking}
                                    disabled={!bookingData.checkIn || !bookingData.checkOut || booking || total <= 0}
                                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-base font-semibold"
                                >
                                    {booking ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Book Now'}
                                </Button>

                                {!user && (
                                    <p className="text-center text-sm text-gray-500">
                                        <Link href="/login" className="text-emerald-600 font-medium hover:underline">Login</Link> to book this stay
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
