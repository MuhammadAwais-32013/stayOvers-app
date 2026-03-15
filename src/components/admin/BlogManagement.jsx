"use client";

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, Plus, Trash2, Edit, X, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';

const BlogManagement = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingBlog, setEditingBlog] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const { logAdminAction } = useAdminAuth();
    const { user } = useAuth();

    const emptyForm = { title: '', description: '', content: '', category: '', featured_image: '', read_time: '' };
    const [formData, setFormData] = useState(emptyForm);

    useEffect(() => {
        fetchBlogs();
    }, []);

    const fetchBlogs = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('blogs')
                .select('*, author:author_id(name)')
                .order('created_at', { ascending: false });
            if (error) throw error;
            setBlogs(data || []);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title) {
            toast({ variant: 'destructive', title: 'Error', description: 'Title is required.' });
            return;
        }
        setSubmitting(true);
        try {
            if (editingBlog) {
                const { error } = await supabase
                    .from('blogs')
                    .update({ ...formData, updated_at: new Date().toISOString() })
                    .eq('id', editingBlog.id);
                if (error) throw error;
                logAdminAction('update_blog', 'blogs', editingBlog.id, formData);
                toast({ title: 'Blog Updated' });
            } else {
                const { error } = await supabase
                    .from('blogs')
                    .insert([{ ...formData, author_id: user?.id }]);
                if (error) throw error;
                logAdminAction('create_blog', 'blogs', null, { title: formData.title });
                toast({ title: 'Blog Published!' });
            }
            setShowForm(false);
            setEditingBlog(null);
            setFormData(emptyForm);
            // Refetch blogs to get the full data with author join
            await fetchBlogs();
        } catch (error) {
            console.error('Blog submit error:', error);
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        } finally {
            setSubmitting(false);
        }
    };

    const deleteBlog = async (id) => {
        if (!window.confirm('Delete this blog post?')) return;
        try {
            const { error } = await supabase.from('blogs').delete().eq('id', id);
            if (error) throw error;
            setBlogs(blogs.filter(b => b.id !== id));
            logAdminAction('delete_blog', 'blogs', id);
            toast({ title: 'Blog Deleted' });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        }
    };

    const startEdit = (blog) => {
        setEditingBlog(blog);
        setFormData({
            title: blog.title || '',
            description: blog.description || '',
            content: blog.content || '',
            category: blog.category || '',
            featured_image: blog.featured_image || '',
            read_time: blog.read_time || '',
        });
        setShowForm(true);
    };

    return (
        <div className="space-y-6">
            {/* Blog Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900">
                                {editingBlog ? 'Edit Blog Post' : 'Create New Blog Post'}
                            </h3>
                            <button onClick={() => { setShowForm(false); setEditingBlog(null); setFormData(emptyForm); }}>
                                <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-gray-700 block mb-1">Title *</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                                    placeholder="Blog title"
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 block mb-1">Description</label>
                                <input
                                    type="text"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                                    placeholder="Short description"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-700 block mb-1">Category</label>
                                    <input
                                        type="text"
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                                        placeholder="e.g. Travel, Tips"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-700 block mb-1">Read Time</label>
                                    <input
                                        type="text"
                                        value={formData.read_time}
                                        onChange={(e) => setFormData({ ...formData, read_time: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                                        placeholder="e.g. 5 min"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 block mb-1">Featured Image URL</label>
                                <input
                                    type="text"
                                    value={formData.featured_image}
                                    onChange={(e) => setFormData({ ...formData, featured_image: e.target.value })}
                                    className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                                    placeholder="https://..."
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700 block mb-1">Content</label>
                                <textarea
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    rows={8}
                                    className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500 resize-y"
                                    placeholder="Write your blog content here..."
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingBlog(null); setFormData(emptyForm); }}>
                                    Cancel
                                </Button>
                                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white" disabled={submitting}>
                                    {submitting ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null}
                                    {editingBlog ? 'Update Post' : 'Publish Post'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
                    <h2 className="text-xl font-bold text-gray-900">Blog Management</h2>
                    <Button onClick={() => { setEditingBlog(null); setFormData(emptyForm); setShowForm(true); }} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                        <Plus className="h-4 w-4 mr-2" /> New Blog Post
                    </Button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-500 font-medium">
                            <tr>
                                <th className="px-6 py-4">Title</th>
                                <th className="px-6 py-4">Category</th>
                                <th className="px-6 py-4">Author</th>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="5" className="p-8 text-center"><Loader2 className="animate-spin h-6 w-6 mx-auto text-emerald-600" /></td></tr>
                            ) : blogs.length > 0 ? blogs.map((blog) => (
                                <tr key={blog.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center">
                                            <FileText className="h-5 w-5 text-emerald-500 mr-3 shrink-0" />
                                            <div>
                                                <div className="font-medium text-gray-900">{blog.title}</div>
                                                <div className="text-gray-500 text-xs truncate max-w-xs">{blog.description}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium">{blog.category || '—'}</span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">{blog.author?.name || 'Unknown'}</td>
                                    <td className="px-6 py-4 text-gray-500 text-xs">{new Date(blog.created_at).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Button size="icon" variant="ghost" onClick={() => startEdit(blog)} className="text-blue-600 hover:bg-blue-50 h-8 w-8">
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button size="icon" variant="ghost" onClick={() => deleteBlog(blog.id)} className="text-red-600 hover:bg-red-50 h-8 w-8">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan="5" className="p-8 text-center text-gray-500">No blog posts yet.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default BlogManagement;
