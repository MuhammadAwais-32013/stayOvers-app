import BlogTeaser from '@/components/BlogTeaser';

export const metadata = {
    title: 'Blog - Stayovers',
    description: 'Travel inspiration, guides, and stories from Stayovers',
};

export default function BlogPage() {
    return (
        <div className="min-h-screen bg-slate-50 py-8">
            <div className="container mx-auto px-4">
                <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">Travel Blog</h1>
            </div>
            <BlogTeaser />
        </div>
    );
}
