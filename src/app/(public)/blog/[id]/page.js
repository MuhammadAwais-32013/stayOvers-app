'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/customSupabaseClient';
import { ArrowLeft, Calendar, Clock, User } from 'lucide-react';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BlogDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) fetchBlog();
    }, [id]);

    const fetchBlog = async () => {
        try {
            const { data, error } = await supabase
                .from('blogs')
                .select('*, author:author_id(name)')
                .eq('id', id)
                .single();

            if (error) throw error;
            setBlog(data);
        } catch (error) {
            console.error('Error fetching blog:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
            </div>
        );
    }

    if (!blog) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
                <p className="text-gray-500 text-lg mb-4">Blog post not found.</p>
                <button
                    onClick={() => router.push('/blog')}
                    className="text-emerald-600 font-medium flex items-center gap-2 hover:underline"
                >
                    <ArrowLeft className="h-4 w-4" /> Back to Blogs
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Hero Image */}
            {blog.featured_image && (
                <div className="relative w-full h-72 md:h-96 overflow-hidden">
                    <img
                        src={blog.featured_image}
                        alt={blog.title}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </div>
            )}

            <div className="container mx-auto px-4 py-8 max-w-3xl">
                {/* Back Button */}
                <motion.button
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => router.push('/blog')}
                    className="flex items-center gap-2 text-emerald-600 font-medium mb-6 hover:text-emerald-700 transition-colors group"
                >
                    <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Blogs
                </motion.button>

                {/* Category Badge */}
                {blog.category && (
                    <span className="inline-block bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-medium mb-4">
                        {blog.category}
                    </span>
                )}

                {/* Title */}
                <motion.h1
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight"
                >
                    {blog.title}
                </motion.h1>

                {/* Meta Info */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-8 pb-6 border-b border-gray-200">
                    {blog.author?.name && (
                        <div className="flex items-center gap-1.5">
                            <User className="h-4 w-4" />
                            <span>{blog.author.name}</span>
                        </div>
                    )}
                    <div className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(blog.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>
                    {blog.read_time && (
                        <div className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4" />
                            <span>{blog.read_time} read</span>
                        </div>
                    )}
                </div>

                {/* Description */}
                {blog.description && (
                    <p className="text-lg text-gray-600 italic mb-8 leading-relaxed">
                        {blog.description}
                    </p>
                )}

                {/* Content */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="prose prose-lg max-w-none text-gray-800 leading-relaxed whitespace-pre-wrap"
                >
                    {blog.content}
                </motion.div>

                {/* Back to Blogs Footer */}
                <div className="mt-12 pt-8 border-t border-gray-200">
                    <button
                        onClick={() => router.push('/blog')}
                        className="flex items-center gap-2 text-emerald-600 font-medium hover:text-emerald-700 transition-colors group"
                    >
                        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                        Back to all articles
                    </button>
                </div>
            </div>
        </div>
    );
}
