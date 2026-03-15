import HeroSection from '@/components/HeroSection';
import SearchBar from '@/components/SearchBar';
import CategorySection from '@/components/CategorySection';
import FeaturedStays from '@/components/FeaturedStays';
import BlogTeaser from '@/components/BlogTeaser';

export default function HomePage() {
    return (
        <>
            <HeroSection />
            <SearchBar />
            <CategorySection />
            <FeaturedStays />
            <BlogTeaser />
        </>
    );
}
