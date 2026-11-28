import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SectionHeading } from '../components/SectionHeading';
import { useApp } from '../context/AppContext';
import { formatDuration, formatINR, SERVICE_CATEGORIES } from '../data/seedData';
import type { ServiceCategory } from '../types';

export function ServicesPage() {
  const { services, catalogLoading, navigate } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ServiceCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((service) => {
      const catMatch = selectedCategory === 'All' || service.category === selectedCategory;
      const textMatch =
        !q ||
        service.name.toLowerCase().includes(q) ||
        service.description.toLowerCase().includes(q) ||
        service.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [services, selectedCategory, searchQuery]);

  return (
    <div className="pt-16 lg:pt-[72px]">
      <section className="py-16 lg:py-20 bg-sage-900 text-sand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            light
            eyebrow="Treatment Menu"
            title="Curated spa, therapy & beauty services"
            subtitle="Explore our full menu of massages, clinical physiotherapy, functional fitness, and botanical skin treatments."
          />
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-sand-50 min-h-[65vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search & Interactive Segmented Category Filter */}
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
                placeholder="Search treatments..."
                aria-label="Search treatments"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-sand-100 border border-sand-200 text-sm text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:border-sage-600 transition-colors"
              />
            </div>

            <div
              className="flex flex-wrap items-center gap-1 p-1 bg-sand-100 border border-sand-200 rounded-lg"
              role="tablist"
              aria-label="Filter treatments by category"
            >
              {SERVICE_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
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

          {/* Results Grid */}
          {catalogLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="bg-sand-100 border border-sand-200 rounded-xl h-96 animate-pulse"
                />
              ))}
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="text-center py-20">
              <p className="font-serif text-2xl text-charcoal-800">No treatments match your filter</p>
              <p className="mt-2 text-sm text-charcoal-500">
                Try clearing your search term or selecting a different category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-5 px-5 py-2.5 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
              {filteredServices.map((service) => (
                <article
                  key={service.id}
                  className="group bg-sand-100 border border-sand-200 rounded-xl overflow-hidden flex flex-col transition-colors hover:border-sage-600/50"
                >
                  <div className="h-56 overflow-hidden">
                    <SafeImage
                      src={service.image_url}
                      alt={service.name}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center gap-2 text-xs text-charcoal-500">
                      <span className="text-sage-700 font-medium">{service.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatDuration(service.duration_minutes)}</span>
                      {service.is_featured && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-gold-700 font-medium">Signature</span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-2 font-serif text-2xl font-semibold text-charcoal-900 leading-snug">
                      {service.name}
                    </h2>
                    <p className="mt-2.5 text-sm text-charcoal-600 leading-relaxed flex-1">
                      {service.description}
                    </p>
                    <div className="mt-6 pt-4 border-t border-sand-200 flex items-center justify-between gap-4">
                      <span className="font-serif text-2xl font-semibold text-gold-700 tabular-nums">
                        {formatINR(service.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate('booking', { service: service.id })}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 transition-colors whitespace-nowrap"
                      >
                        Book Now
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
