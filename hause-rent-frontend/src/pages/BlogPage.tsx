import React, { useState } from 'react';
import { Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { BLOG_POSTS } from '../data/mockData';

const CATEGORIES = [
  'View all',
  'Destination guide',
  'Remote working',
  'Property investing',
  'Property insights'
] as const;

export const BlogPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('View all');
  const [heroSlide, setHeroSlide] = useState(0);

  const heroSlides = [
    {
      title: 'We rent your property',
      subtitle: 'Guaranteed monthly rent, vetted corporate tenants, and full property care in London.',
      image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1400&q=80'
    },
    {
      title: 'Flexible living for modern teams',
      subtitle: 'Move-in ready apartments tailored for extended stays and remote work.',
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1400&q=80'
    }
  ];

  const visiblePosts =
    selectedCategory === 'View all'
      ? BLOG_POSTS
      : BLOG_POSTS.filter((post) => post.category === selectedCategory);

  return (
    <div className="pt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900">
          Flex Living
          <br />
          Insights
        </h1>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-sm">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`pb-1 transition-colors ${
                selectedCategory === cat
                  ? 'text-[#064749] font-bold border-b-2 border-[#064749]'
                  : 'text-zinc-600 hover:text-[#064749]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 relative h-[420px] w-full overflow-hidden">
        <img
          src={heroSlides[heroSlide].image}
          alt={heroSlides[heroSlide].title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/25" />

        <div className="absolute left-0 top-1/2 -translate-y-1/2 bg-white rounded-r-3xl p-8 sm:p-10 max-w-md shadow-lg">
          <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900">
            {heroSlides[heroSlide].title}
          </h2>
          <p className="mt-3 text-sm text-zinc-600 leading-relaxed">
            {heroSlides[heroSlide].subtitle}
          </p>
        </div>

        <div className="absolute bottom-6 left-8 right-8 flex justify-between">
          <button
            type="button"
            onClick={() => setHeroSlide((prev) => (prev === 0 ? heroSlides.length - 1 : prev - 1))}
            className="w-10 h-10 rounded-lg bg-white/90 hover:bg-white flex items-center justify-center shadow"
          >
            <ChevronLeft className="w-5 h-5 text-zinc-800" />
          </button>
          <button
            type="button"
            onClick={() => setHeroSlide((prev) => (prev + 1) % heroSlides.length)}
            className="w-10 h-10 rounded-lg bg-white/90 hover:bg-white flex items-center justify-center shadow"
          >
            <ChevronRight className="w-5 h-5 text-zinc-800" />
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {visiblePosts.map((post) => (
            <article
              key={post.id}
              className="bg-[#F4F4F4] rounded-3xl overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <div>
                <div className="h-52 overflow-hidden">
                  <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-6 -mt-5 relative">
                  <span className="inline-block bg-[#E2F1E8] text-[#064749] text-xs font-semibold px-4 py-1.5 rounded-full">
                    {post.category}
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-zinc-900 leading-snug">{post.title}</h3>
                  <p className="mt-2 text-xs text-zinc-600 leading-relaxed">{post.excerpt}</p>
                </div>
              </div>
              <div className="px-6 pb-6 flex items-center gap-1.5 text-xs font-medium text-zinc-700">
                <Clock className="w-3.5 h-3.5 text-[#064749]" />
                <span>{post.readTime}</span>
              </div>
            </article>
          ))}
        </div>

        <h2 className="mt-20 text-2xl font-bold text-center text-zinc-900">Featured posts</h2>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {BLOG_POSTS.filter((p) => p.featured).map((post) => (
            <div key={post.id} className="bg-[#F4F4F4] rounded-3xl overflow-hidden">
              <img src={post.image} alt={post.title} className="w-full h-44 object-cover" />
              <div className="p-5">
                <h4 className="font-bold text-zinc-900">{post.title}</h4>
                <p className="mt-2 text-xs text-zinc-600">{post.excerpt}</p>
                <div className="mt-4 flex items-center gap-1.5 text-xs text-zinc-700">
                  <Clock className="w-3.5 h-3.5 text-[#064749]" />
                  <span>{post.readTime}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
