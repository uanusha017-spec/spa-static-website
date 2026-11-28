import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Calendar, Search } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SectionHeading } from '../components/SectionHeading';
import { useApp } from '../context/AppContext';
import { BLOG_CATEGORIES } from '../data/seedData';
import type { BlogCategory } from '../types';

export function BlogPage() {
  const { blogs, catalogLoading, params, navigate } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'All' | BlogCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const activeArticle = useMemo(() => {
    if (!params.post) return null;
    return blogs.find((b) => b.slug === params.post || b.id === params.post) || null;
  }, [blogs, params.post]);

  const filteredBlogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return blogs.filter((post) => {
      const catMatch = selectedCategory === 'All' || post.category === selectedCategory;
      const textMatch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [blogs, selectedCategory, searchQuery]);

  // Article Reader View
  if (activeArticle) {
    const related = blogs
      .filter((b) => b.id !== activeArticle.id)
      .slice(0, 2);

    return (
      <div className="pt-16 lg:pt-[72px] bg-sand-50 min-h-screen">
        <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <button
            type="button"
            onClick={() => navigate('blog')}
            className="inline-flex items-center gap-2 text-sm font-medium text-sage-800 hover:text-gold-700 transition-colors mb-8"
          >
            <ArrowLeft size={16} />
            Back to Wellness Journal
          </button>

          <div className="flex flex-wrap items-center gap-2 text-xs text-charcoal-500">
            <span className="text-sage-700 font-medium">{activeArticle.category}</span>
            <span aria-hidden="true">·</span>
            <span>{activeArticle.published_date}</span>
            <span aria-hidden="true">·</span>
            <span>{activeArticle.read_time}</span>
            <span aria-hidden="true">·</span>
            <span>By {activeArticle.author}</span>
          </div>

          <h1 className="mt-4 font-serif text-3xl sm:text-5xl font-semibold text-charcoal-900 leading-[1.12] text-balance">
            {activeArticle.title}
          </h1>

          <p className="mt-5 text-lg text-charcoal-600 leading-relaxed">
            {activeArticle.excerpt}
          </p>

          <div className="mt-8 rounded-xl overflow-hidden border border-sand-200 aspect-[16/9]">
            <SafeImage
              src={activeArticle.image_url}
              alt={activeArticle.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="mt-10 space-y-5 text-base text-charcoal-800 leading-[1.8]">
            {activeArticle.content
              .split(/\n\s*\n/)
              .map((paragraph, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {paragraph.trim()}
                </p>
              ))}
          </div>

          {/* Contextual Booking CTA */}
          <div className="mt-12 p-7 rounded-xl bg-sage-900 text-sand-50 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <p className="text-xs text-gold-300 tracking-wide">Unique Beauty & Wellness Spa</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold">
                Experience this care in person
              </h2>
              <p className="mt-1 text-sm text-sand-200">
                Book a personalized session with our Dharwad therapists.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('booking')}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-gold-500 text-charcoal-950 text-sm font-semibold hover:bg-gold-400 transition-colors whitespace-nowrap"
            >
              <Calendar size={16} />
              Book Appointment
            </button>
          </div>

          {related.length > 0 && (
            <div className="mt-14 pt-10 border-t border-sand-200">
              <h2 className="font-serif text-2xl font-semibold text-charcoal-900 mb-6">
                More from the Journal
              </h2>
              <div className="grid sm:grid-cols-2 gap-6">
                {related.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => navigate('blog', { post: post.slug })}
                    className="text-left p-5 rounded-xl bg-sand-100 border border-sand-200 hover:border-sage-600/50 transition-colors"
                  >
                    <p className="text-xs text-charcoal-500">
                      {post.category} · {post.read_time}
                    </p>
                    <p className="mt-1.5 font-serif text-xl font-semibold text-charcoal-900 leading-snug">
                      {post.title}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </article>
      </div>
    );
  }

  const [featuredPost, ...restPosts] = filteredBlogs;

  return (
    <div className="pt-16 lg:pt-[72px]">
      <section className="py-16 lg:py-20 bg-sage-900 text-sand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            light
            eyebrow="Wellness Journal"
            title="Guides on recovery, skincare & mindful rest"
            subtitle="Insights written by our massage therapists, physiotherapists, and estheticians in Dharwad."
          />
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-sand-50 min-h-[65vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search & Category Filter */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-sand-200">
            <div className="relative w-full lg:max-w-sm">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                aria-label="Search blog articles"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-sand-100 border border-sand-200 text-sm text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:border-sage-600"
              />
            </div>

            <div
              className="flex flex-wrap items-center gap-1 p-1 bg-sand-100 border border-sand-200 rounded-lg"
              role="tablist"
              aria-label="Filter articles by topic"
            >
              {BLOG_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                    selectedCategory === category
                      ? 'bg-sage-700 text-sand-50'
                      : 'text-charcoal-600 hover:text-charcoal-900 hover:bg-sand-200/70'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {catalogLoading ? (
            <div className="grid md:grid-cols-3 gap-6 mt-10">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-sand-100 border border-sand-200 rounded-xl h-80 animate-pulse"
                />
              ))}
            </div>
          ) : !featuredPost ? (
            <div className="text-center py-20">
              <p className="font-serif text-2xl text-charcoal-800">No articles found</p>
              <p className="mt-2 text-sm text-charcoal-500">
                Try another category or clear your search filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-5 px-5 py-2.5 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 transition-colors"
              >
                Show All Articles
              </button>
            </div>
          ) : (
            <div className="mt-10 space-y-12">
              {/* Featured Lead Story */}
              <article className="grid lg:grid-cols-2 gap-8 items-stretch bg-sand-100 border border-sand-200 rounded-xl overflow-hidden">
                <div className="h-72 lg:h-full overflow-hidden">
                  <SafeImage
                    src={featuredPost.image_url}
                    alt={featuredPost.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-7 sm:p-10 flex flex-col justify-center">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-charcoal-500">
                    <span className="text-sage-700 font-medium">{featuredPost.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredPost.published_date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredPost.read_time}</span>
                  </div>
                  <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-charcoal-900 leading-[1.15] text-balance">
                    {featuredPost.title}
                  </h2>
                  <p className="mt-4 text-sm sm:text-base text-charcoal-600 leading-relaxed">
                    {featuredPost.excerpt}
                  </p>
                  <div className="mt-6 pt-5 border-t border-sand-200 flex items-center justify-between gap-4">
                    <span className="text-xs text-charcoal-500">By {featuredPost.author}</span>
                    <button
                      type="button"
                      onClick={() => navigate('blog', { post: featuredPost.slug })}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-sage-800 hover:text-gold-700 transition-colors whitespace-nowrap"
                    >
                      Read Full Article
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </article>

              {/* Secondary Grid */}
              {restPosts.length > 0 && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {restPosts.map((post) => (
                    <article
                      key={post.id}
                      className="group bg-sand-100 border border-sand-200 rounded-xl overflow-hidden flex flex-col hover:border-sage-600/50 transition-colors"
                    >
                      <div className="h-52 overflow-hidden">
                        <SafeImage
                          src={post.image_url}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </div>
                      <div className="p-6 flex flex-col flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-charcoal-500">
                          <span className="text-sage-700 font-medium">{post.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{post.published_date}</span>
                          <span aria-hidden="true">·</span>
                          <span>{post.read_time}</span>
                        </div>
                        <h3 className="mt-2.5 font-serif text-2xl font-semibold text-charcoal-900 leading-snug">
                          {post.title}
                        </h3>
                        <p className="mt-2.5 text-sm text-charcoal-600 leading-relaxed line-clamp-3 flex-1">
                          {post.excerpt}
                        </p>
                        <div className="mt-5 pt-4 border-t border-sand-200 flex items-center justify-between gap-3">
                          <span className="text-xs text-charcoal-500 truncate">
                            By {post.author}
                          </span>
                          <button
                            type="button"
                            onClick={() => navigate('blog', { post: post.slug })}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-sage-800 hover:text-gold-700 transition-colors whitespace-nowrap"
                          >
                            Read
                            <ArrowRight size={14} />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
