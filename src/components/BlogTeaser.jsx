"use client";


import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, Clock, Loader2 } from 'lucide-react';
import { useBlogs } from '@/contexts/BlogContext';
import Link from 'next/link';

const BlogTeaser = () => {
  const { blogs, loading } = useBlogs();


  if (loading) {
    return <div className="py-24 flex justify-center"><Loader2 className="animate-spin h-8 w-8 text-emerald-600" /></div>;
  }

  // Display only top 3 blogs
  const displayedBlogs = blogs.slice(0, 3);

  return (
    <section className="py-16 md:py-24 px-4 bg-gradient-to-b from-slate-50 to-white">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Travel Inspiration
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Explore our latest guides and stories to help plan your perfect escape
          </p>
        </motion.div>

        {displayedBlogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {displayedBlogs.map((post, index) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 h-full flex flex-col"
              >
                <div className="relative h-56 overflow-hidden shrink-0">
                  <img
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    src={post.featured_image || 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800'}
                  />
                  <div className="absolute top-4 left-4 bg-emerald-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                    {post.category || 'Travel'}
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-grow">
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>{post.created_at ? new Date(post.created_at).toLocaleDateString() : 'Recent'}</span>
                    </div>
                    {post.read_time && (
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>{post.read_time}</span>
                      </div>
                    )}
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-emerald-600 transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-gray-600 mb-4 flex-grow line-clamp-3">
                    {post.description || post.content?.substring(0, 100)}...
                  </p>

                  <div className="mt-auto">
                    <Link
                      href={`/blog/${post.id}`}
                      className="text-emerald-600 font-semibold flex items-center space-x-2 hover:space-x-3 transition-all"
                    >
                      <span>Read More</span>
                      <ArrowRight className="h-5 w-5" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 text-gray-500">
            No blog posts available at the moment.
          </div>
        )}

        <div className="text-center">
          <Link
            href="/blog"
            className="inline-flex items-center border border-emerald-600 text-emerald-600 hover:bg-emerald-50 px-4 py-2 rounded-md font-medium transition-colors"
          >
            View All Articles
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BlogTeaser;
