import { ArrowRight, Calendar, Star } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SectionHeading } from '../components/SectionHeading';
import { useApp } from '../context/AppContext';
import {
  BUSINESS_INFO,
  formatDuration,
  formatINR,
  SPA_IMAGE_ASSETS,
} from '../data/seedData';

export function HomePage() {
  const { services, staff, blogs, reviews, navigate } = useApp();

  const featuredServices = services.filter((s) => s.is_featured).slice(0, 6);
  const displayServices = featuredServices.length > 0 ? featuredServices : services.slice(0, 6);
  const displayStaff = staff.slice(0, 4);
  const latestBlogs = blogs.slice(0, 3);
  const displayReviews = reviews.slice(0, 4);

  return (
    <div>
      {/* 1. Full-Bleed Editorial Hero */}
      <section className="relative min-h-[88vh] flex items-center bg-charcoal-950">
        <div className="absolute inset-0">
          <SafeImage
            src={SPA_IMAGE_ASSETS.heroSanctuary}
            alt="Sunlit sanctuary treatment room at Unique Beauty & Wellness Spa in Dharwad"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal-950/85 via-charcoal-950/55 to-charcoal-950/20" />
        </div>

        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.22em] text-gold-300 mb-5">
              Unisex Wellness Sanctuary · {BUSINESS_INFO.city}
            </p>
            <h1 className="font-serif text-[clamp(2.5rem,5vw,4rem)] text-sand-50 font-semibold leading-[1.08] text-balance">
              Restore your body, calm your mind.
            </h1>
            <p className="mt-6 text-base sm:text-lg text-sand-200 leading-relaxed max-w-xl">
              Experience clinical massage, physiotherapy, personal mobility, and botanical
              skincare at {BUSINESS_INFO.fullName}. A serene Vidyagiri sanctuary tailored to
              complete wellbeing.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('booking')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-gold-500 text-charcoal-950 text-sm font-semibold tracking-wide hover:bg-gold-400 transition-colors whitespace-nowrap"
              >
                <Calendar size={17} />
                Book Your Appointment
              </button>
              <button
                type="button"
                onClick={() => navigate('services')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg border border-sand-200/45 text-sand-50 text-sm font-medium tracking-wide hover:bg-sand-50/10 transition-colors whitespace-nowrap"
              >
                Explore Services
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width Key Proof Bar Directly Below Hero */}
      <section className="bg-sage-900 border-y border-sage-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:divide-x lg:divide-sage-800">
            {[
              { value: `${services.length}+`, label: 'Curated Wellness Treatments' },
              { value: `${staff.length}`, label: 'Certified Therapists & Physios' },
              { value: '12+ yrs', label: 'Clinical Practice in Dharwad' },
              { value: '4.9 / 5', label: 'Verified Guest Satisfaction' },
            ].map((stat, idx) => (
              <div key={stat.label} className={idx > 0 ? 'lg:pl-8' : ''}>
                <p className="font-serif text-3xl text-gold-400 font-semibold tabular-nums">
                  {stat.value}
                </p>
                <p className="text-xs text-sand-300 mt-1 tracking-wide">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Sanctuary Story Split */}
      <section className="py-20 lg:py-28 bg-sand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-stretch">
            <div className="overflow-hidden rounded-xl border border-sand-200">
              <SafeImage
                src={SPA_IMAGE_ASSETS.interiorLounge}
                alt="Herbal tea lounge inside Unique Beauty & Wellness Spa"
                className="w-full h-80 lg:h-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-center">
              <SectionHeading
                eyebrow="Welcome to Unique Beauty"
                title="A quiet sanctuary for body and mind"
                subtitle="We believe restoration should be unhurried, hygienic, and deeply personal. Every appointment begins with a brief clinical intake so your therapist adapts pressure, botanical oils, and pacing to your exact needs."
              />

              <div className="mt-8 divide-y divide-sand-200 border-t border-sand-200">
                {[
                  {
                    index: '01',
                    title: 'Natural & Hygienic Standards',
                    body: 'Sanitized private suites, fresh organic cotton linens, and cold-pressed botanical oils for every guest.',
                  },
                  {
                    index: '02',
                    title: 'Personalized Clinical Care',
                    body: 'Treatments blend traditional Ayurvedic wisdom with modern orthopedic physiotherapy protocols.',
                  },
                  {
                    index: '03',
                    title: 'Welcoming Unisex Environment',
                    body: 'Thoughtfully designed spaces where men and women alike unwind, recover, and feel completely at ease.',
                  },
                ].map((item) => (
                  <div key={item.index} className="py-4 flex gap-5">
                    <span className="font-mono text-xs text-gold-700 pt-1 tabular-nums">
                      {item.index}.
                    </span>
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-charcoal-900">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-charcoal-600 leading-relaxed">{item.body}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="inline-flex items-center gap-2 text-sm font-medium text-sage-800 hover:text-gold-700 transition-colors"
                >
                  Read our sanctuary story
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Signature Treatments */}
      <section className="py-20 lg:py-28 bg-sand-100 border-y border-sand-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <SectionHeading
              eyebrow="Signature Menu"
              title="Restorative treatments"
              subtitle="From targeted deep tissue bodywork and clinical physiotherapy to luminous botanical facials."
            />
            <button
              type="button"
              onClick={() => navigate('services')}
              className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-sage-700 text-sage-800 text-sm font-medium hover:bg-sage-700 hover:text-sand-50 transition-colors whitespace-nowrap"
            >
              View All Services
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayServices.map((service) => (
              <article
                key={service.id}
                className="group bg-sand-50 border border-sand-200 rounded-xl overflow-hidden flex flex-col transition-colors hover:border-sage-600/50"
              >
                <div className="h-52 overflow-hidden">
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
                  </div>
                  <h3 className="mt-2 font-serif text-2xl font-semibold text-charcoal-900 leading-snug">
                    {service.name}
                  </h3>
                  <p className="mt-2 text-sm text-charcoal-600 leading-relaxed line-clamp-2 flex-1">
                    {service.description}
                  </p>
                  <div className="mt-5 pt-4 border-t border-sand-200 flex items-center justify-between gap-4">
                    <span className="font-serif text-2xl font-semibold text-gold-700 tabular-nums">
                      {formatINR(service.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('booking', { service: service.id })}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-sage-800 hover:text-gold-700 transition-colors whitespace-nowrap"
                    >
                      Book session
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Meet Your Therapists */}
      <section className="py-20 lg:py-28 bg-sage-900 text-sand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <SectionHeading
              light
              eyebrow="Our Practitioners"
              title="Experienced hands you can trust"
              subtitle="Certified spa therapists, physiotherapists, and skincare specialists dedicated to thoughtful, unhurried care."
            />
            <button
              type="button"
              onClick={() => navigate('staff')}
              className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-gold-400/70 text-gold-300 text-sm font-medium hover:bg-gold-400 hover:text-charcoal-950 transition-colors whitespace-nowrap"
            >
              Meet the Full Team
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayStaff.map((member) => (
              <article
                key={member.id}
                className="group bg-sage-800/50 border border-sage-700/70 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="h-64 overflow-hidden">
                  <SafeImage
                    src={member.image_url}
                    alt={member.name}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-xs text-gold-300 tabular-nums">
                    <Star size={13} className="fill-gold-400 text-gold-400" />
                    <span>{member.rating.toFixed(1)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{member.experience_years} yrs exp</span>
                  </div>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-sand-50">
                    {member.name}
                  </h3>
                  <p className="text-xs text-sand-300 mt-0.5">{member.role}</p>
                  <p className="mt-3 text-xs text-sand-300/90 leading-relaxed flex-1">
                    {member.specialties.join(' · ')}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('booking', { staff: member.id })}
                    className="mt-4 pt-3 border-t border-sage-700/70 text-left text-xs font-medium text-gold-300 hover:text-gold-100 inline-flex items-center gap-1.5 transition-colors"
                  >
                    Book with {member.name.split(' ')[0]}
                    <ArrowRight size={13} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Guest Testimonials (Proof Adjacency) */}
      <section className="py-20 lg:py-28 bg-sand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            center
            eyebrow="Guest Stories"
            title="Trusted across Dharwad & Hubballi"
            subtitle="Real experiences shared by our regular guests after massage, physiotherapy, and skincare sessions."
          />

          <div className="grid md:grid-cols-2 gap-6 mt-12">
            {displayReviews.map((review) => (
              <blockquote
                key={review.id}
                className="bg-sand-100 border border-sand-200 rounded-xl p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-gold-600 mb-4" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: Math.round(review.rating) }).map((_, i) => (
                      <Star key={i} size={15} className="fill-gold-500 text-gold-500" />
                    ))}
                  </div>
                  <p className="text-charcoal-800 text-base leading-relaxed">
                    “{review.comment}”
                  </p>
                </div>
                <footer className="mt-6 pt-4 border-t border-sand-200 flex items-center justify-between text-xs text-charcoal-500">
                  <span className="font-medium text-charcoal-900 text-sm">{review.author_name}</span>
                  <span>{review.author_role || 'Verified Guest'}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Latest from the Wellness Journal (Blogs) */}
      <section className="py-20 lg:py-24 bg-sand-100 border-t border-sand-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <SectionHeading
              eyebrow="Wellness Journal"
              title="Notes on recovery, rest & skincare"
              subtitle="Practical wellness guides written by our therapists and physiotherapists."
            />
            <button
              type="button"
              onClick={() => navigate('blog')}
              className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-sage-700 text-sage-800 text-sm font-medium hover:bg-sage-700 hover:text-sand-50 transition-colors whitespace-nowrap"
            >
              Read All Articles
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {latestBlogs.map((post) => (
              <article
                key={post.id}
                className="group bg-sand-50 border border-sand-200 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="h-48 overflow-hidden">
                  <SafeImage
                    src={post.image_url}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-xs text-charcoal-500">
                    <span className="text-sage-700 font-medium">{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.published_date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.read_time}</span>
                  </div>
                  <h3 className="mt-2.5 font-serif text-xl font-semibold text-charcoal-900 leading-snug">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-sm text-charcoal-600 leading-relaxed line-clamp-2 flex-1">
                    {post.excerpt}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('blog', { post: post.slug })}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-sage-800 hover:text-gold-700 transition-colors"
                  >
                    Read article
                    <ArrowRight size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Closing Appointment CTA */}
      <section className="relative py-20 lg:py-24 bg-sage-900 text-sand-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-xs font-medium tracking-[0.2em] text-gold-300 mb-3">
            Vidyagiri · Dharwad
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-balance">
            Ready to schedule your restorative visit?
          </h2>
          <p className="mt-4 text-base text-sand-200 leading-relaxed">
            Reserve your preferred treatment, therapist, and time slot online in under two minutes.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => navigate('booking')}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-gold-500 text-charcoal-950 text-sm font-semibold hover:bg-gold-400 transition-colors whitespace-nowrap"
            >
              <Calendar size={17} />
              Schedule Your Visit
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg border border-sand-200/40 text-sand-50 text-sm font-medium hover:bg-sand-50/10 transition-colors whitespace-nowrap"
            >
              Send an Enquiry
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
