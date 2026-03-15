"use client";

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { Loader2, Trash2, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';

const ReviewManagement = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const { logAdminAction } = useAdminAuth();

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('reviews')
                .select('*, guest:guest_id(name, email), property:property_id(title)')
                .order('created_at', { ascending: false });
            if (error) throw error;
            setReviews(data || []);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        } finally {
            setLoading(false);
        }
    };

    const deleteReview = async (id) => {
        if (!window.confirm('Delete this review? This cannot be undone.')) return;
        try {
            const { error } = await supabase.from('reviews').delete().eq('id', id);
            if (error) throw error;
            setReviews(reviews.filter(r => r.id !== id));
            logAdminAction('delete_review', 'reviews', id);
            toast({ title: 'Review Deleted' });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        }
    };

    const renderStars = (rating) => {
        return (
            <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={`h-4 w-4 ${star <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`}
                    />
                ))}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">Review Management</h2>
                    <p className="text-sm text-gray-500 mt-1">Monitor and moderate user reviews</p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-500 font-medium">
                            <tr>
                                <th className="px-6 py-4">Guest</th>
                                <th className="px-6 py-4">Property</th>
                                <th className="px-6 py-4">Rating</th>
                                <th className="px-6 py-4">Comment</th>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="6" className="p-8 text-center"><Loader2 className="animate-spin h-6 w-6 mx-auto text-emerald-600" /></td></tr>
                            ) : reviews.length > 0 ? reviews.map((review) => (
                                <tr key={review.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div>
                                            <div className="font-medium text-gray-900">{review.guest?.name || 'Unknown'}</div>
                                            <div className="text-gray-500 text-xs">{review.guest?.email}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-700 font-medium">{review.property?.title || 'Unknown'}</td>
                                    <td className="px-6 py-4">{renderStars(review.rating)}</td>
                                    <td className="px-6 py-4">
                                        <p className="text-gray-600 text-xs max-w-xs truncate">{review.comment || '—'}</p>
                                    </td>
                                    <td className="px-6 py-4 text-gray-500 text-xs">{new Date(review.created_at).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 text-right">
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            onClick={() => deleteReview(review.id)}
                                            className="text-red-600 hover:bg-red-50 h-8 w-8"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan="6" className="p-8 text-center text-gray-500">No reviews yet.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ReviewManagement;
