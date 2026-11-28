import type {
  BlogCategory,
  BlogPost,
  GalleryCategory,
  GalleryItem,
  ReviewItem,
  ServiceCategory,
  ServiceItem,
  StaffMember,
} from '../types';

export const BUSINESS_INFO = {
  brandName: 'Unique Beauty',
  fullName: 'Unique Beauty & Wellness Unisex Spa',
  city: 'Dharwad',
  address: 'JSS College Road, Vidyagiri, Dharwad, Karnataka 580004',
  phone: '+91 98765 43210',
  email: 'hello@uniquebeautywellness.com',
  hours: [
    { day: 'Monday – Friday', time: '9:00 AM – 8:00 PM' },
    { day: 'Saturday', time: '9:00 AM – 9:00 PM' },
    { day: 'Sunday', time: '10:00 AM – 6:00 PM' },
  ],
  social: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    google: 'https://maps.google.com/?q=JSS+College+Road+Vidyagiri+Dharwad',
  },
} as const;

export const TIME_SLOTS: string[] = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
  '17:00',
  '17:30',
  '18:00',
  '18:30',
  '19:00',
  '19:30',
];

export const SERVICE_CATEGORIES: Array<'All' | ServiceCategory> = [
  'All',
  'Massage',
  'Therapy',
  'Fitness',
  'Beauty',
  'Spa',
];

export const BLOG_CATEGORIES: Array<'All' | BlogCategory> = [
  'All',
  'Wellness',
  'Massage',
  'Skincare',
  'Physiotherapy',
  'Holistic Living',
];

export const GALLERY_CATEGORIES: Array<'All' | GalleryCategory> = [
  'All',
  'Spa',
  'Massage',
  'Beauty',
  'Therapy',
];

export const SPA_IMAGE_ASSETS = {
  heroSanctuary: '/src/assets/images/hero_spa_sanctuary_1795859324814.jpg',
  massageTherapy: '/src/assets/images/spa_massage_therapy_1795859324773.jpg',
  facialBeauty: '/src/assets/images/spa_facial_beauty_1795859324579.jpg',
  physiotherapy: '/src/assets/images/spa_physiotherapy_wellness_1795859324487.jpg',
  interiorLounge: '/src/assets/images/spa_interior_lounge_1795859324222.jpg',
  therapistPortrait: '/src/assets/images/spa_therapist_portrait_1795859324127.jpg',
} as const;

export const IMAGE_PRESET_OPTIONS = [
  { label: 'Treatment Suite Sanctuary', value: SPA_IMAGE_ASSETS.heroSanctuary },
  { label: 'Basalt Stones & Aromatherapy Oils', value: SPA_IMAGE_ASSETS.massageTherapy },
  { label: 'Botanical Clay & Facial Ritual', value: SPA_IMAGE_ASSETS.facialBeauty },
  { label: 'Physiotherapy & Rehab Studio', value: SPA_IMAGE_ASSETS.physiotherapy },
  { label: 'Herbal Tea Relaxation Lounge', value: SPA_IMAGE_ASSETS.interiorLounge },
  { label: 'Practitioner Portrait', value: SPA_IMAGE_ASSETS.therapistPortrait },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'svc-deep-tissue-massage',
    name: 'Deep Tissue Restoration Massage',
    category: 'Massage',
    description:
      'Targeted slow-pressure bodywork releasing chronic muscular knots along the neck, shoulders, and lower back using warm sesame and eucalyptus oil.',
    duration_minutes: 60,
    price: 1899,
    image_url: SPA_IMAGE_ASSETS.massageTherapy,
    is_featured: true,
    sort_order: 1,
  },
  {
    id: 'svc-aromatherapy-escape',
    name: 'Signature Botanical Aromatherapy',
    category: 'Massage',
    description:
      'Full-body rhythmic massage infused with cold-pressed lavender, vetiver, and sweet orange essential oils to quiet the nervous system and restore sleep.',
    duration_minutes: 75,
    price: 2199,
    image_url: SPA_IMAGE_ASSETS.heroSanctuary,
    is_featured: true,
    sort_order: 2,
  },
  {
    id: 'svc-orthopedic-physio',
    name: 'Clinical Physiotherapy & Mobility',
    category: 'Therapy',
    description:
      'One-on-one postural assessment, myofascial release, and guided joint mobilization for desk strain, sports recovery, and chronic back stiffness.',
    duration_minutes: 45,
    price: 1299,
    image_url: SPA_IMAGE_ASSETS.physiotherapy,
    is_featured: true,
    sort_order: 3,
  },
  {
    id: 'svc-botanical-glow-facial',
    name: 'Botanical Radiance Clay Facial',
    category: 'Beauty',
    description:
      'Gentle enzymatic exfoliation, mineral green-clay detoxification, lymphatic jade-roller sculpting, and rosehip hydration tailored for Indian skin.',
    duration_minutes: 60,
    price: 1699,
    image_url: SPA_IMAGE_ASSETS.facialBeauty,
    is_featured: true,
    sort_order: 4,
  },
  {
    id: 'svc-hot-stone-ritual',
    name: 'Warm Basalt Hot Stone Ritual',
    category: 'Spa',
    description:
      'Heated volcanic stones placed along meridian pathways melt deep muscular rigidity and improve peripheral circulation for effortless calm.',
    duration_minutes: 90,
    price: 2799,
    image_url: SPA_IMAGE_ASSETS.massageTherapy,
    is_featured: true,
    sort_order: 5,
  },
  {
    id: 'svc-functional-fitness-rehab',
    name: 'Personal Mobility & Core Conditioning',
    category: 'Fitness',
    description:
      'Guided 1-on-1 strength, breathwork, and core alignment session designed to rebuild joint stability, flexibility, and daily energy.',
    duration_minutes: 60,
    price: 1199,
    image_url: SPA_IMAGE_ASSETS.physiotherapy,
    is_featured: true,
    sort_order: 6,
  },
  {
    id: 'svc-ayurvedic-abhyanga',
    name: 'Traditional Warm Herbal Abhyanga',
    category: 'Spa',
    description:
      'Synchronized warm medicated herbal oil therapy followed by soothing steam to nourish skin elasticity, ease fatigue, and balance vitality.',
    duration_minutes: 75,
    price: 2499,
    image_url: SPA_IMAGE_ASSETS.interiorLounge,
    is_featured: false,
    sort_order: 7,
  },
  {
    id: 'svc-head-neck-reflexology',
    name: 'Shirodhara & Foot Reflexology',
    category: 'Therapy',
    description:
      'Calming scalp tension release paired with precision plantar pressure-point therapy to clear mental fatigue and soothe tired legs.',
    duration_minutes: 45,
    price: 1099,
    image_url: SPA_IMAGE_ASSETS.heroSanctuary,
    is_featured: false,
    sort_order: 8,
  },
  {
    id: 'svc-bridal-wellness-polish',
    name: 'Full-Body Botanical Polish & Wrap',
    category: 'Beauty',
    description:
      'Sandalwood, saffron, and walnut-shell exfoliation finished with a nourishing kokum butter wrap for luminous, silky skin.',
    duration_minutes: 90,
    price: 3299,
    image_url: SPA_IMAGE_ASSETS.facialBeauty,
    is_featured: false,
    sort_order: 9,
  },
];

export const DEFAULT_STAFF: StaffMember[] = [
  {
    id: 'staff-ananya-kulkarni',
    name: 'Ananya Kulkarni',
    role: 'Lead Spa Therapist & Wellness Director',
    experience_years: 12,
    rating: 4.9,
    bio: 'Trained in clinical aromatherapy and traditional Ayurvedic bodywork in Kerala and Bengaluru, Ananya leads every guest consultation with calm precision and warmth.',
    specialties: ['Deep Tissue', 'Aromatherapy', 'Abhyanga', 'Hot Stone'],
    image_url: SPA_IMAGE_ASSETS.therapistPortrait,
    sort_order: 1,
  },
  {
    id: 'staff-dr-rohan-deshpande',
    name: 'Dr. Rohan Deshpande',
    role: 'Senior Physiotherapist (MPT)',
    experience_years: 9,
    rating: 4.9,
    bio: 'Specializing in orthopedic rehabilitation, posture correction, and athletic recovery, Dr. Rohan blends evidence-based physiotherapy with restorative manual therapy.',
    specialties: ['Physiotherapy', 'Sports Rehab', 'Posture Care', 'Myofascial Release'],
    image_url: SPA_IMAGE_ASSETS.physiotherapy,
    sort_order: 2,
  },
  {
    id: 'staff-meera-patil',
    name: 'Meera Patil',
    role: 'Senior Esthetician & Skincare Specialist',
    experience_years: 8,
    rating: 4.8,
    bio: 'Passionate about barrier-first botanical skincare, Meera crafts gentle facial protocols that revive dull, stressed skin without harsh synthetic peels.',
    specialties: ['Botanical Facials', 'Lymphatic Sculpting', 'Body Polish'],
    image_url: SPA_IMAGE_ASSETS.facialBeauty,
    sort_order: 3,
  },
  {
    id: 'staff-vikram-joshi',
    name: 'Vikram Joshi',
    role: 'Mobility & Functional Fitness Coach',
    experience_years: 7,
    rating: 4.9,
    bio: 'Certified strength and corrective movement coach helping Dharwad professionals move pain-free through structured breathwork, mobility flows, and core stability.',
    specialties: ['Mobility Training', 'Core Rehab', 'Breathwork'],
    image_url: SPA_IMAGE_ASSETS.interiorLounge,
    sort_order: 4,
  },
  {
    id: 'staff-kavya-hebbal',
    name: 'Kavya Hebbal',
    role: 'Holistic Bodywork & Reflexology Specialist',
    experience_years: 6,
    rating: 4.8,
    bio: 'Known for her intuitive pressure control and soothing reflexology techniques, Kavya helps guests unwind chronic tension and restore restful sleep cycles.',
    specialties: ['Reflexology', 'Swedish Massage', 'Scalp Therapy'],
    image_url: SPA_IMAGE_ASSETS.massageTherapy,
    sort_order: 5,
  },
];

export const DEFAULT_BLOGS: BlogPost[] = [
  {
    id: 'blog-deep-tissue-vs-aromatherapy',
    title: 'Deep Tissue vs. Aromatherapy: Choosing the Right Massage for Your Week',
    slug: 'deep-tissue-vs-aromatherapy-choosing-the-right-massage',
    category: 'Massage',
    excerpt:
      'Understanding how slow structural muscle release differs from nervous-system aromatherapy helps you book the session your body truly needs.',
    content: `When guests visit Unique Beauty & Wellness in Dharwad, one of the most common questions at reception is whether to choose a Deep Tissue Restoration session or a Botanical Aromatherapy massage. While both leave you feeling lighter, they work through two very different physiological pathways.

Deep tissue massage focuses on the deeper layers of muscle fibers and connective fascia. Using measured forearm and knuckle pressure along the cervical spine, scapulae, and lumbar region, your therapist breaks down adhesions built up from hours at a laptop, long commutes, or intense training. You should expect firm, deliberate strokes paired with slow exhales.

Aromatherapy massage, by contrast, works directly with the parasympathetic nervous system. Long, flowing rhythmic strokes combined with pure essential oils such as Himalayan lavender, vetiver, and sweet orange lower circulating cortisol and quiet mental chatter. It is the ideal choice when exhaustion feels emotional or when disrupted sleep is your main concern.

Still unsure? During your five-minute pre-treatment intake, our therapists assess shoulder tension, hydration, and sleep quality so we can blend targeted upper-back release with calming botanical oils in a single custom session.`,
    author: 'Ananya Kulkarni',
    read_time: '4 min read',
    image_url: SPA_IMAGE_ASSETS.massageTherapy,
    status: 'published',
    published_date: 'November 18, 2026',
  },
  {
    id: 'blog-posture-recovery-desk-workers',
    title: 'Five Daily Physiotherapy Resets for Desk-Induced Neck and Back Strain',
    slug: 'five-daily-physiotherapy-resets-for-desk-strain',
    category: 'Physiotherapy',
    excerpt:
      'Simple two-minute clinical mobility habits recommended by our Vidyagiri physiotherapy studio to prevent stiffness before it turns into chronic pain.',
    content: `Forward-head posture adds up to fifteen extra kilograms of mechanical load onto the cervical spine for every few centimeters your chin drifts toward a monitor. Over months, the chest tightens while mid-back stabilizers weaken.

1. Chin Tucks Against a Wall: Stand with heels and shoulder blades touching the wall and gently glide your chin straight back for five seconds, repeating ten times every afternoon.
2. Thoracic Open-Book Rotations: Spend ninety seconds opening your upper ribcage on each side to restore rotation and relieve lower-back compensation.
3. Diaphragmatic Rib Expansion: Shallow chest breathing locks up the scalene muscles of the neck. Take six slow nasal breaths into your lower ribs before lunch.
4. Hip Flexor Half-Kneeling Stretch: Sitting shortens the psoas muscle, pulling the pelvis forward. Counteract this with a gentle thirty-second stretch per side after work.
5. Monthly Myofascial Maintenance: Combining daily movement snacks with a structured 45-minute physiotherapy mobility tune-up keeps minor stiffness from escalating into nerve irritation.`,
    author: 'Dr. Rohan Deshpande',
    read_time: '5 min read',
    image_url: SPA_IMAGE_ASSETS.physiotherapy,
    status: 'published',
    published_date: 'November 10, 2026',
  },
  {
    id: 'blog-seasonal-botanical-skincare',
    title: 'Transitioning Your Skincare Routine for Dry Winter Mornings in North Karnataka',
    slug: 'transitioning-skincare-routine-dry-winter-mornings',
    category: 'Skincare',
    excerpt:
      'Protect your skin barrier during crisp Dharwad mornings with gentle mineral clays, cold-pressed botanical oils, and lymphatic massage.',
    content: `As November breezes cool Dharwad mornings, lower humidity quietly draws moisture out of the epidermis. Foaming cleansers and over-exfoliation that felt refreshing in summer can suddenly trigger tightness, dullness, and uneven texture.

Start by switching to a non-stripping cream or honey-oat cleanser that preserves natural lipids. Twice a week, replace abrasive scrubs with a finely milled mineral clay mask blended with rose hydrosol—it lifts city dust without scratching the barrier.

After cleansing on damp skin, press three drops of cold-pressed rosehip or squalane oil into the cheeks and jawline using upward lymphatic strokes with a chilled jade roller. Within ten days, microcirculation improves and morning puffiness noticeably subsides.

For deeper cellular hydration, our Botanical Radiance Clay Facial pairs warm herbal steam with custom botanical serums tailored to your exact skin profile.`,
    author: 'Meera Patil',
    read_time: '4 min read',
    image_url: SPA_IMAGE_ASSETS.facialBeauty,
    status: 'published',
    published_date: 'October 29, 2026',
  },
  {
    id: 'blog-sanctuary-evening-ritual',
    title: 'Designing a Twenty-Minute Evening Unwind Ritual at Home',
    slug: 'designing-twenty-minute-evening-unwind-ritual',
    category: 'Holistic Living',
    excerpt:
      'Borrow three quiet practices from our relaxation lounge—warm herbal infusions, dimmed amber light, and foot reflexology—for deeper rest.',
    content: `True wellness should not end the moment you step out of our spa doors. One of the simplest ways to sustain the calm of a treatment is building a predictable twenty-minute transition between your workday and sleep.

Begin by brewing a caffeine-free infusion of tulsi, chamomile, and crushed cardamom. Sip it slowly without screens while dimming overhead white LEDs in favor of a single warm amber lamp.

Next, warm a teaspoon of sesame or coconut oil between your palms and spend five quiet minutes massaging the arches of your feet and the base of your big toes. In reflexology, the sole holds dense nerve endings that directly signal safety to the brainstem.

Close with four minutes of slow 4-6 breathing—inhaling for four counts and extending the exhale to six. Practiced consistently, this short sanctuary ritual lowers evening heart rate and improves morning clarity.`,
    author: 'Ananya Kulkarni',
    read_time: '3 min read',
    image_url: SPA_IMAGE_ASSETS.interiorLounge,
    status: 'published',
    published_date: 'October 14, 2026',
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'gal-sanctuary-suite',
    title: 'Sunlit Travertine Treatment Suite',
    category: 'Spa',
    image_url: SPA_IMAGE_ASSETS.heroSanctuary,
    sort_order: 1,
  },
  {
    id: 'gal-basalt-aroma',
    title: 'Warm Basalt Stones & Pure Botanical Oils',
    category: 'Massage',
    image_url: SPA_IMAGE_ASSETS.massageTherapy,
    sort_order: 2,
  },
  {
    id: 'gal-botanical-clay',
    title: 'Organic Mineral Clay & Jade Ritual',
    category: 'Beauty',
    image_url: SPA_IMAGE_ASSETS.facialBeauty,
    sort_order: 3,
  },
  {
    id: 'gal-physio-studio',
    title: 'Clinical Physiotherapy & Mobility Studio',
    category: 'Therapy',
    image_url: SPA_IMAGE_ASSETS.physiotherapy,
    sort_order: 4,
  },
  {
    id: 'gal-tea-lounge',
    title: 'Post-Treatment Herbal Tea Lounge',
    category: 'Spa',
    image_url: SPA_IMAGE_ASSETS.interiorLounge,
    sort_order: 5,
  },
  {
    id: 'gal-holistic-care',
    title: 'Personalized Practitioner Care',
    category: 'Therapy',
    image_url: SPA_IMAGE_ASSETS.therapistPortrait,
    sort_order: 6,
  },
];

export const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author_name: 'Priya Nadkarni',
    author_role: 'Architect, Vidyagiri',
    rating: 5,
    comment:
      'After three weeks of persistent neck stiffness from studio deadlines, two deep tissue and physiotherapy sessions with Ananya and Dr. Rohan completely restored my range of motion. Spotlessly clean and genuinely tranquil.',
  },
  {
    id: 'rev-2',
    author_name: 'Siddharth Kulkarni',
    author_role: 'Software Engineer, Hubballi-Dharwad',
    rating: 5,
    comment:
      'Easily the most hygienic and thoughtfully run unisex spa in Dharwad. Online booking took under a minute, the therapists actually listen before starting, and the warm basalt stone ritual melted away months of fatigue.',
  },
  {
    id: 'rev-3',
    author_name: 'Shruti Joshi',
    author_role: 'Professor, Karnataka University',
    rating: 5,
    comment:
      'Meera’s botanical clay facial gave my skin a calm, lasting glow without any redness or heavy fragrance. Sipping warm herbal tea in the lounge afterwards felt like a mini retreat.',
  },
  {
    id: 'rev-4',
    author_name: 'Nikhil Patil',
    author_role: 'Marathon Runner, Dharwad',
    rating: 5,
    comment:
      'Combining Vikram’s mobility sessions with Dr. Rohan’s myofascial recovery shaved stiffness off my weekly training blocks. Warm hospitality backed by real clinical skill.',
  },
];

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins === 0 ? `${hrs} hr` : `${hrs} hr ${mins} min`;
}

export function formatTime12h(time24: string): string {
  const parts = time24.split(':').map(Number);
  if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return time24;
  const [h, m] = parts;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${hour12}:${m.toString().padStart(2, '0')} ${period}`;
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 150);
}
