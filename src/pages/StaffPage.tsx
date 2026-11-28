import { useState } from 'react';
import { ArrowRight, Calendar, Star, X } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SectionHeading } from '../components/SectionHeading';
import { useApp } from '../context/AppContext';
import type { StaffMember } from '../types';

export function StaffPage() {
  const { staff, catalogLoading, navigate } = useApp();
  const [selectedMember, setSelectedMember] = useState<StaffMember | null>(null);

  return (
    <div className="pt-16 lg:pt-[72px]">
      <section className="py-16 lg:py-20 bg-sage-900 text-sand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            light
            eyebrow="Our Practitioners"
            title="The hands that heal"
            subtitle="Meet the certified massage therapists, physiotherapists, mobility coaches, and estheticians who guide every session."
          />
        </div>
      </section>

      <section className="py-12 lg:py-20 bg-sand-50 min-h-[65vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {catalogLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-sand-100 border border-sand-200 rounded-xl h-96 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {staff.map((member) => (
                <article
                  key={member.id}
                  className="group bg-sand-100 border border-sand-200 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="h-72 overflow-hidden">
                    <SafeImage
                      src={member.image_url}
                      alt={member.name}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center gap-2 text-xs text-charcoal-500 tabular-nums">
                      <Star size={13} className="fill-gold-500 text-gold-500" />
                      <span className="font-medium text-charcoal-800">{member.rating.toFixed(1)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{member.experience_years} years experience</span>
                    </div>
                    <h2 className="mt-2 font-serif text-2xl font-semibold text-charcoal-900">
                      {member.name}
                    </h2>
                    <p className="text-xs font-medium text-gold-700 mt-0.5">{member.role}</p>
                    <p className="mt-3 text-sm text-charcoal-600 leading-relaxed line-clamp-3 flex-1">
                      {member.bio}
                    </p>
                    <p className="mt-4 pt-3 border-t border-sand-200 text-xs text-sage-800">
                      {member.specialties.join(' · ')}
                    </p>

                    <div className="mt-5 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedMember(member)}
                        className="flex-1 py-2.5 px-4 rounded-lg border border-sage-700 text-sage-800 text-sm font-medium hover:bg-sage-100 transition-colors whitespace-nowrap"
                      >
                        View Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('booking', { staff: member.id })}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 transition-colors whitespace-nowrap"
                      >
                        <Calendar size={14} />
                        Book
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Practitioner Detail Modal */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-950/70 backdrop-blur-xs"
          onClick={() => setSelectedMember(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="staff-modal-title"
        >
          <div
            className="bg-sand-50 border border-sand-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64">
              <SafeImage
                src={selectedMember.image_url}
                alt={selectedMember.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/85 via-charcoal-950/20 to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-sand-50/90 text-charcoal-900 flex items-center justify-center hover:bg-sand-50 transition-colors"
                aria-label="Close profile"
              >
                <X size={18} />
              </button>
              <div className="absolute bottom-5 left-6 right-6">
                <h2
                  id="staff-modal-title"
                  className="font-serif text-3xl font-semibold text-sand-50"
                >
                  {selectedMember.name}
                </h2>
                <p className="text-xs text-gold-300 tracking-wide mt-0.5">{selectedMember.role}</p>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3 text-sm text-charcoal-600 pb-5 border-b border-sand-200 tabular-nums">
                <span className="inline-flex items-center gap-1.5 font-medium text-charcoal-900">
                  <Star size={15} className="fill-gold-500 text-gold-500" />
                  {selectedMember.rating.toFixed(1)} / 5.0
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedMember.experience_years} years of clinical experience</span>
              </div>

              <h3 className="mt-5 font-serif text-xl font-semibold text-charcoal-900">About</h3>
              <p className="mt-2 text-sm text-charcoal-600 leading-relaxed">{selectedMember.bio}</p>

              <h3 className="mt-6 font-serif text-xl font-semibold text-charcoal-900">
                Specialties
              </h3>
              <p className="mt-2 text-sm text-sage-800 leading-relaxed">
                {selectedMember.specialties.join('  ·  ')}
              </p>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedMember.id;
                    setSelectedMember(null);
                    navigate('booking', { staff: id });
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 transition-colors"
                >
                  <Calendar size={16} />
                  Book Appointment with {selectedMember.name.split(' ')[0]}
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
