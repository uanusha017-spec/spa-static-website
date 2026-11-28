import { useState } from 'react';
import { Expand, X } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SectionHeading } from '../components/SectionHeading';
import { useApp } from '../context/AppContext';
import { GALLERY_CATEGORIES } from '../data/seedData';
import type { GalleryCategory, GalleryItem } from '../types';

export function GalleryPage() {
  const { gallery, catalogLoading } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'All' | GalleryCategory>('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const visibleItems =
    selectedCategory === 'All'
      ? gallery
      : gallery.filter((item) => item.category === selectedCategory);

  return (
    <div className="pt-16 lg:pt-[72px]">
      <section className="py-16 lg:py-20 bg-sage-900 text-sand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            light
            eyebrow="Photo Gallery"
            title="Step inside our sanctuary"
            subtitle="Take a visual tour of our private treatment suites, physiotherapy studio, botanical apothecary, and tea lounge."
          />
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-sand-50 min-h-[65vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Interactive Category Filter */}
          <div className="flex justify-center mb-10">
            <div
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-sand-100 border border-sand-200 rounded-lg"
              role="tablist"
              aria-label="Filter gallery photos"
            >
              {GALLERY_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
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
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="bg-sand-100 border border-sand-200 rounded-xl h-72 animate-pulse"
                />
              ))}
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="text-center py-20 text-charcoal-500 text-sm">
              No gallery photographs found in this category yet.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="group relative text-left rounded-xl overflow-hidden border border-sand-200 bg-sand-100 aspect-[4/3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
                >
                  <SafeImage
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/80 via-charcoal-950/15 to-transparent flex items-end justify-between p-5">
                    <div>
                      <p className="text-xs text-gold-300 tracking-wide">{item.category}</p>
                      <p className="font-serif text-xl text-sand-50 font-medium mt-0.5">
                        {item.title}
                      </p>
                    </div>
                    <span className="w-9 h-9 rounded-lg bg-sand-50/90 text-charcoal-900 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <Expand size={15} />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-950/85 backdrop-blur-xs"
          onClick={() => setLightboxItem(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
        >
          <div
            className="relative max-w-4xl w-full bg-charcoal-950 rounded-xl overflow-hidden border border-charcoal-800"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-lg bg-sand-50 text-charcoal-900 flex items-center justify-center hover:bg-sand-200 transition-colors"
              aria-label="Close image preview"
            >
              <X size={18} />
            </button>
            <SafeImage
              src={lightboxItem.image_url}
              alt={lightboxItem.title}
              className="w-full max-h-[78vh] object-contain bg-charcoal-950"
            />
            <div className="px-6 py-4 bg-charcoal-950 border-t border-charcoal-800 flex items-center justify-between gap-4">
              <div>
                <p className="font-serif text-xl text-sand-50">{lightboxItem.title}</p>
                <p className="text-xs text-gold-300 mt-0.5">{lightboxItem.category}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
