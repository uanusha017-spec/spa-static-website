import { Calendar } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SectionHeading } from '../components/SectionHeading';
import { useApp } from '../context/AppContext';
import { BUSINESS_INFO, SPA_IMAGE_ASSETS } from '../data/seedData';

const CORE_VALUES = [
  {
    index: '01',
    title: 'Holistic Wellness',
    text: 'We look beyond temporary relief, pairing therapeutic bodywork with recovery habits for body, mind, and restorative sleep.',
  },
  {
    index: '02',
    title: 'Hygiene First',
    text: 'Every treatment suite is thoroughly sanitized between visits with fresh organic linens and individually sealed botanical oils.',
  },
  {
    index: '03',
    title: 'Genuine Care',
    text: 'No rushed scripts. Every session opens with a calm consultation so pressure, pacing, and focus zones fit your day.',
  },
  {
    index: '04',
    title: 'Expert Hands',
    text: 'Certified massage therapists, clinical physiotherapists, and estheticians bringing years of specialized training.',
  },
  {
    index: '05',
    title: 'For Everyone',
    text: 'A respectful, welcoming unisex sanctuary in Vidyagiri where men and women alike can recover and unwind with ease.',
  },
  {
    index: '06',
    title: 'Attention to Detail',
    text: 'From warmed towels and acoustic calm to freshly steeped tulsi-chamomile tea, every sensory detail is intentional.',
  },
];

export function AboutPage() {
  const { navigate } = useApp();

  return (
    <div className="pt-16 lg:pt-[72px]">
      {/* Hero Banner */}
      <section className="relative py-20 lg:py-28 bg-charcoal-950 text-sand-50">
        <div className="absolute inset-0">
          <SafeImage
            src={SPA_IMAGE_ASSETS.heroSanctuary}
            alt="Unique Beauty & Wellness Spa sanctuary"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-charcoal-950/70" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-xs font-medium tracking-[0.22em] text-gold-300 mb-3">
            Our Story · {BUSINESS_INFO.city}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight text-balance">
            Thoughtful bodywork and tranquil beauty care in Vidyagiri
          </h1>
          <p className="mt-5 text-base sm:text-lg text-sand-200 leading-relaxed">
            Built to bring clinical precision and serene spa hospitality together under one calm
            roof in Dharwad.
          </p>
        </div>
      </section>

      {/* Story Split */}
      <section className="py-16 lg:py-24 bg-sand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-stretch">
            <div className="overflow-hidden rounded-xl border border-sand-200">
              <SafeImage
                src={SPA_IMAGE_ASSETS.therapistPortrait}
                alt="Lead therapist at Unique Beauty & Wellness Spa"
                className="w-full h-80 lg:h-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-center">
              <SectionHeading
                eyebrow="Who We Are"
                title="Tailored care because no two bodies are the same"
              />
              <div className="mt-6 space-y-4 text-base text-charcoal-600 leading-relaxed">
                <p>
                  {BUSINESS_INFO.fullName} was founded on JSS College Road in Vidyagiri with a
                  simple promise: make authentic, unhurried wellness accessible to every resident
                  of Dharwad and Hubballi.
                </p>
                <p>
                  Over twelve years of combined clinical practice, we have brought together deep
                  tissue and aromatherapy bodywork, orthopedic physiotherapy, functional mobility
                  training, and barrier-safe botanical skincare under one serene roof.
                </p>
                <p>
                  Whether you arrive seeking relief from persistent neck and back tension,
                  recovering from athletic strain, or simply carving out ninety quiet minutes to
                  reset, our practitioners tailor every detail around you.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 lg:py-24 bg-sage-900 text-sand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            center
            light
            eyebrow="What We Stand For"
            title="Our core values"
            subtitle="The principles that guide every treatment, consultation, and interaction."
          />

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
            {CORE_VALUES.map((val) => (
              <div
                key={val.index}
                className="bg-sage-800/50 border border-sage-700/70 rounded-xl p-7"
              >
                <p className="font-mono text-xs text-gold-300 tabular-nums">{val.index}.</p>
                <h3 className="mt-3 font-serif text-2xl font-semibold text-sand-50">
                  {val.title}
                </h3>
                <p className="mt-2.5 text-sm text-sand-200 leading-relaxed">{val.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="py-16 lg:py-20 bg-sand-100 border-t border-sand-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal-900 text-balance">
            Come experience the difference
          </h2>
          <p className="mt-3 text-base text-charcoal-600 leading-relaxed">
            Schedule your session online or reach out with any questions about our therapies.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => navigate('booking')}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 transition-colors"
            >
              <Calendar size={16} />
              Book Your Appointment
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg border border-sand-300 text-charcoal-800 text-sm font-medium hover:bg-sand-200/70 transition-colors"
            >
              Contact Us
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
