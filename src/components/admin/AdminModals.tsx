import React, { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import {
  BLOG_CATEGORIES,
  GALLERY_CATEGORIES,
  IMAGE_PRESET_OPTIONS,
  SERVICE_CATEGORIES,
  slugify,
  SPA_IMAGE_ASSETS,
  TIME_SLOTS,
} from '../../data/seedData';
import type {
  BlogCategory,
  BlogPost,
  BlogStatus,
  BookingRecord,
  BookingStatus,
  EnquiryRecord,
  EnquiryStatus,
  GalleryCategory,
  GalleryItem,
  ServiceCategory,
  ServiceItem,
  StaffMember,
} from '../../types';
import {
  createBooking,
  formatFirestoreTimestamp,
  saveBlog,
  saveGalleryItem,
  saveService,
  saveStaff,
  updateBooking,
  updateEnquiry,
} from '../../lib/dataService';

interface ModalShellProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

function ModalShell({ title, onClose, children }: ModalShellProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-950/65 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="bg-sand-50 border border-sand-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-sand-50 border-b border-sand-200">
          <h2 className="font-serif text-2xl font-semibold text-charcoal-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg text-charcoal-600 hover:bg-sand-200/70 flex items-center justify-center"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// --- 1. Blog Post CRUD Modal ---

export function BlogFormModal({
  initial,
  onClose,
}: {
  initial?: BlogPost | null;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initial?.title || '');
  const [slug, setSlug] = useState(initial?.slug || '');
  const [category, setCategory] = useState<BlogCategory>(initial?.category || 'Wellness');
  const [author, setAuthor] = useState(initial?.author || 'Ananya Kulkarni');
  const [readTime, setReadTime] = useState(initial?.read_time || '4 min read');
  const [publishedDate, setPublishedDate] = useState(
    initial?.published_date ||
      new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  );
  const [status, setStatus] = useState<BlogStatus>(initial?.status || 'published');
  const [imageUrl, setImageUrl] = useState(initial?.image_url || SPA_IMAGE_ASSETS.massageTherapy);
  const [excerpt, setExcerpt] = useState(initial?.excerpt || '');
  const [content, setContent] = useState(initial?.content || '');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!initial) {
      setSlug(slugify(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (title.trim().length < 3 || excerpt.trim().length < 10 || content.trim().length < 20) {
      setErr('Please fill in a title (3+ chars), excerpt (10+ chars), and article body (20+ chars).');
      return;
    }
    setSaving(true);
    try {
      await saveBlog(
        {
          title: title.trim(),
          slug: slugify(slug || title),
          category,
          author: author.trim() || 'Unique Beauty Team',
          read_time: readTime.trim() || '4 min read',
          published_date: publishedDate.trim(),
          status,
          image_url: imageUrl.trim(),
          excerpt: excerpt.trim(),
          content: content.trim(),
        },
        initial?.id
      );
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Unable to save blog post.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell title={initial ? 'Edit Blog Article' : 'Create Blog Article'} onClose={onClose}>
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-charcoal-700 mb-1">Article Title *</label>
          <input
            type="text"
            required
            maxLength={160}
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="e.g. Benefits of Monthly Aromatherapy for Deep Sleep"
            className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">URL Slug *</label>
            <input
              type="text"
              required
              maxLength={160}
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-xs font-mono focus:outline-none focus:border-sage-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as BlogCategory)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            >
              {BLOG_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Author *</label>
            <input
              type="text"
              required
              maxLength={100}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Read Time</label>
            <input
              type="text"
              maxLength={30}
              value={readTime}
              onChange={(e) => setReadTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as BlogStatus)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            >
              <option value="published">Published (Visible on Site)</option>
              <option value="draft">Draft (Admin Only)</option>
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">
              Cover Image Preset
            </label>
            <select
              value={IMAGE_PRESET_OPTIONS.some((o) => o.value === imageUrl) ? imageUrl : 'custom'}
              onChange={(e) => {
                if (e.target.value !== 'custom') setImageUrl(e.target.value);
              }}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            >
              {IMAGE_PRESET_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
              <option value="custom">Custom Image URL</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">
              Published Date Label
            </label>
            <input
              type="text"
              maxLength={40}
              value={publishedDate}
              onChange={(e) => setPublishedDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-charcoal-700 mb-1">Image Path / URL</label>
          <input
            type="text"
            maxLength={500}
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg bg-white border border-sand-200 text-xs font-mono focus:outline-none focus:border-sage-600"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-charcoal-700 mb-1">
            Short Excerpt *
          </label>
          <textarea
            required
            rows={2}
            maxLength={400}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Concise summary displayed on blog cards..."
            className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600 resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-charcoal-700 mb-1">
            Article Content * (separate paragraphs with blank lines)
          </label>
          <textarea
            required
            rows={7}
            maxLength={15000}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write the full wellness guide here..."
            className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm leading-relaxed focus:outline-none focus:border-sage-600"
          />
        </div>

        {err && <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">{err}</p>}

        <div className="flex justify-end gap-3 pt-4 border-t border-sand-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-sand-300 text-sm text-charcoal-700 hover:bg-sand-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 disabled:opacity-60"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            {initial ? 'Save Changes' : 'Publish Article'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// --- 2. Service CRUD Modal ---

export function ServiceFormModal({
  initial,
  nextOrder,
  onClose,
}: {
  initial?: ServiceItem | null;
  nextOrder: number;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial?.name || '');
  const [category, setCategory] = useState<ServiceCategory>(initial?.category || 'Massage');
  const [duration, setDuration] = useState(initial?.duration_minutes ?? 60);
  const [price, setPrice] = useState(initial?.price ?? 1499);
  const [sortOrder, setSortOrder] = useState(initial?.sort_order ?? nextOrder);
  const [isFeatured, setIsFeatured] = useState(initial?.is_featured ?? false);
  const [imageUrl, setImageUrl] = useState(initial?.image_url || SPA_IMAGE_ASSETS.massageTherapy);
  const [description, setDescription] = useState(initial?.description || '');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (name.trim().length < 2 || description.trim().length < 10) {
      setErr('Name (2+ chars) and description (10+ chars) are required.');
      return;
    }
    setSaving(true);
    try {
      await saveService(
        {
          name: name.trim(),
          category,
          duration_minutes: Number(duration),
          price: Number(price),
          sort_order: Number(sortOrder),
          is_featured: isFeatured,
          image_url: imageUrl.trim(),
          description: description.trim(),
        },
        initial?.id
      );
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Unable to save service.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell title={initial ? 'Edit Treatment' : 'Add New Treatment'} onClose={onClose}>
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Treatment Name *</label>
            <input
              type="text"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ServiceCategory)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            >
              {SERVICE_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Price (INR ₹) *</label>
            <input
              type="number"
              required
              min={0}
              max={100000}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm tabular-nums focus:outline-none focus:border-sage-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Duration (mins) *</label>
            <input
              type="number"
              required
              min={15}
              max={360}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm tabular-nums focus:outline-none focus:border-sage-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Sort Order</label>
            <input
              type="number"
              min={0}
              max={1000}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm tabular-nums focus:outline-none focus:border-sage-600"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 items-center">
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Image Preset</label>
            <select
              value={IMAGE_PRESET_OPTIONS.some((o) => o.value === imageUrl) ? imageUrl : 'custom'}
              onChange={(e) => {
                if (e.target.value !== 'custom') setImageUrl(e.target.value);
              }}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            >
              {IMAGE_PRESET_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
              <option value="custom">Custom URL</option>
            </select>
          </div>
          <label className="flex items-center gap-2.5 pt-5 text-sm text-charcoal-800 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="w-4 h-4 accent-sage-700"
            />
            Feature on Home page
          </label>
        </div>

        <div>
          <label className="block text-xs font-medium text-charcoal-700 mb-1">Description *</label>
          <textarea
            required
            rows={4}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600 resize-none"
          />
        </div>

        {err && <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">{err}</p>}

        <div className="flex justify-end gap-3 pt-4 border-t border-sand-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-sand-300 text-sm text-charcoal-700 hover:bg-sand-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 disabled:opacity-60"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            {initial ? 'Update Treatment' : 'Create Treatment'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// --- 3. Staff CRUD Modal ---

export function StaffFormModal({
  initial,
  nextOrder,
  onClose,
}: {
  initial?: StaffMember | null;
  nextOrder: number;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial?.name || '');
  const [role, setRole] = useState(initial?.role || '');
  const [experienceYears, setExperienceYears] = useState(initial?.experience_years ?? 5);
  const [rating, setRating] = useState(initial?.rating ?? 4.9);
  const [specialtiesText, setSpecialtiesText] = useState(
    initial?.specialties?.join(', ') || 'Deep Tissue, Aromatherapy'
  );
  const [imageUrl, setImageUrl] = useState(initial?.image_url || SPA_IMAGE_ASSETS.therapistPortrait);
  const [sortOrder, setSortOrder] = useState(initial?.sort_order ?? nextOrder);
  const [bio, setBio] = useState(initial?.bio || '');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (name.trim().length < 2 || role.trim().length < 2 || bio.trim().length < 10) {
      setErr('Name, role, and a short biography (10+ chars) are required.');
      return;
    }
    setSaving(true);
    try {
      await saveStaff(
        {
          name: name.trim(),
          role: role.trim(),
          experience_years: Number(experienceYears),
          rating: Number(rating),
          specialties: specialtiesText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 8),
          image_url: imageUrl.trim(),
          sort_order: Number(sortOrder),
          bio: bio.trim(),
        },
        initial?.id
      );
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Unable to save practitioner.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell title={initial ? 'Edit Practitioner' : 'Add Practitioner'} onClose={onClose}>
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Full Name *</label>
            <input
              type="text"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Role / Title *</label>
            <input
              type="text"
              required
              maxLength={100}
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Experience (yrs)</label>
            <input
              type="number"
              min={0}
              max={60}
              value={experienceYears}
              onChange={(e) => setExperienceYears(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm tabular-nums focus:outline-none focus:border-sage-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Rating (1–5)</label>
            <input
              type="number"
              step="0.1"
              min={1}
              max={5}
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm tabular-nums focus:outline-none focus:border-sage-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Sort Order</label>
            <input
              type="number"
              min={0}
              max={1000}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm tabular-nums focus:outline-none focus:border-sage-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-charcoal-700 mb-1">
            Specialties (comma separated, up to 8)
          </label>
          <input
            type="text"
            value={specialtiesText}
            onChange={(e) => setSpecialtiesText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-charcoal-700 mb-1">Portrait Image</label>
          <select
            value={IMAGE_PRESET_OPTIONS.some((o) => o.value === imageUrl) ? imageUrl : 'custom'}
            onChange={(e) => {
              if (e.target.value !== 'custom') setImageUrl(e.target.value);
            }}
            className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
          >
            {IMAGE_PRESET_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
            <option value="custom">Custom URL</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-charcoal-700 mb-1">Biography *</label>
          <textarea
            required
            rows={4}
            maxLength={1000}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600 resize-none"
          />
        </div>

        {err && <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">{err}</p>}

        <div className="flex justify-end gap-3 pt-4 border-t border-sand-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-sand-300 text-sm text-charcoal-700 hover:bg-sand-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 disabled:opacity-60"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            {initial ? 'Update Practitioner' : 'Add Practitioner'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// --- 4. Gallery CRUD Modal ---

export function GalleryFormModal({
  initial,
  nextOrder,
  onClose,
}: {
  initial?: GalleryItem | null;
  nextOrder: number;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initial?.title || '');
  const [category, setCategory] = useState<GalleryCategory>(initial?.category || 'Spa');
  const [imageUrl, setImageUrl] = useState(initial?.image_url || SPA_IMAGE_ASSETS.heroSanctuary);
  const [sortOrder, setSortOrder] = useState(initial?.sort_order ?? nextOrder);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (title.trim().length < 2 || !imageUrl.trim()) {
      setErr('Photo title and image path are required.');
      return;
    }
    setSaving(true);
    try {
      await saveGalleryItem(
        {
          title: title.trim(),
          category,
          image_url: imageUrl.trim(),
          sort_order: Number(sortOrder),
        },
        initial?.id
      );
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Unable to save gallery item.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell title={initial ? 'Edit Gallery Photo' : 'Add Gallery Photo'} onClose={onClose}>
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-charcoal-700 mb-1">Photo Caption *</label>
          <input
            type="text"
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as GalleryCategory)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            >
              {GALLERY_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Sort Order</label>
            <input
              type="number"
              min={0}
              max={1000}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm tabular-nums focus:outline-none focus:border-sage-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-charcoal-700 mb-1">Image Asset Preset</label>
          <select
            value={IMAGE_PRESET_OPTIONS.some((o) => o.value === imageUrl) ? imageUrl : 'custom'}
            onChange={(e) => {
              if (e.target.value !== 'custom') setImageUrl(e.target.value);
            }}
            className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
          >
            {IMAGE_PRESET_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
            <option value="custom">Custom URL</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-charcoal-700 mb-1">Image Path / URL *</label>
          <input
            type="text"
            required
            maxLength={500}
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg bg-white border border-sand-200 text-xs font-mono focus:outline-none focus:border-sage-600"
          />
        </div>

        {err && <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">{err}</p>}

        <div className="flex justify-end gap-3 pt-4 border-t border-sand-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-sand-300 text-sm text-charcoal-700 hover:bg-sand-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 disabled:opacity-60"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            {initial ? 'Save Photo' : 'Add Photo'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// --- 5. Booking CRUD Modal ---

export function BookingFormModal({
  initial,
  services,
  staff,
  onClose,
}: {
  initial?: BookingRecord | null;
  services: ServiceItem[];
  staff: StaffMember[];
  onClose: () => void;
}) {
  const defaultService = services[0];
  const defaultStaff = staff[0];

  const [serviceId, setServiceId] = useState(initial?.service_id || defaultService?.id || '');
  const [staffId, setStaffId] = useState(initial?.staff_id || defaultStaff?.id || '');
  const [bookingDate, setBookingDate] = useState(
    initial?.booking_date || new Date().toISOString().slice(0, 10)
  );
  const [bookingTime, setBookingTime] = useState(initial?.booking_time || '10:00');
  const [clientName, setClientName] = useState(initial?.client_name || '');
  const [clientEmail, setClientEmail] = useState(initial?.client_email || '');
  const [clientPhone, setClientPhone] = useState(initial?.client_phone || '');
  const [status, setStatus] = useState<BookingStatus>(initial?.status || 'confirmed');
  const [notes, setNotes] = useState(initial?.notes || '');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const svc = services.find((s) => s.id === serviceId);
    const st = staff.find((m) => m.id === staffId);
    if (!svc || !st || clientName.trim().length < 2) {
      setErr('Please choose a service, therapist, and guest details.');
      return;
    }

    setSaving(true);
    try {
      if (initial) {
        await updateBooking(initial.id, {
          service_id: svc.id,
          service_name: svc.name,
          service_price: svc.price,
          staff_id: st.id,
          staff_name: st.name,
          booking_date: bookingDate,
          booking_time: bookingTime,
          client_name: clientName.trim(),
          client_email: clientEmail.trim(),
          client_phone: clientPhone.trim(),
          notes: notes.trim(),
          status,
        });
      } else {
        await createBooking({
          service_id: svc.id,
          service_name: svc.name,
          service_price: svc.price,
          staff_id: st.id,
          staff_name: st.name,
          booking_date: bookingDate,
          booking_time: bookingTime,
          client_name: clientName.trim(),
          client_email: clientEmail.trim(),
          client_phone: clientPhone.trim(),
          notes: notes.trim(),
          status,
        });
      }
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Unable to save booking.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell title={initial ? 'Edit Appointment' : 'Create Manual Appointment'} onClose={onClose}>
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Treatment *</label>
            <select
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (₹{s.price})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Therapist *</label>
            <select
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            >
              {staff.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Date *</label>
            <input
              type="date"
              required
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm tabular-nums focus:outline-none focus:border-sage-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Time *</label>
            <select
              value={bookingTime}
              onChange={(e) => setBookingTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm tabular-nums focus:outline-none focus:border-sage-600"
            >
              {TIME_SLOTS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as BookingStatus)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            >
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Guest Name *</label>
            <input
              type="text"
              required
              maxLength={100}
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Email *</label>
            <input
              type="email"
              required
              maxLength={150}
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">Phone *</label>
            <input
              type="tel"
              required
              maxLength={30}
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-charcoal-700 mb-1">Notes</label>
          <textarea
            rows={3}
            maxLength={1000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600 resize-none"
          />
        </div>

        {err && <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">{err}</p>}

        <div className="flex justify-end gap-3 pt-4 border-t border-sand-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-sand-300 text-sm text-charcoal-700 hover:bg-sand-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 disabled:opacity-60"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            {initial ? 'Update Booking' : 'Save Booking'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// --- 6. Contact Enquiry Detail & Notes Modal ---

export function EnquiryDetailModal({
  enquiry,
  onClose,
}: {
  enquiry: EnquiryRecord;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<EnquiryStatus>(enquiry.status);
  const [adminNotes, setAdminNotes] = useState(enquiry.admin_notes || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateEnquiry(enquiry.id, { status, admin_notes: adminNotes.trim() });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell title="Contact Enquiry Details" onClose={onClose}>
      <div className="space-y-5">
        <div className="grid sm:grid-cols-2 gap-4 text-sm pb-4 border-b border-sand-200">
          <div>
            <p className="text-xs text-charcoal-500">From</p>
            <p className="font-medium text-charcoal-900 mt-0.5">{enquiry.name}</p>
            <p className="text-xs text-charcoal-600">{enquiry.email}</p>
            {enquiry.phone && (
              <p className="text-xs text-charcoal-600 tabular-nums">{enquiry.phone}</p>
            )}
          </div>
          <div className="sm:text-right">
            <p className="text-xs text-charcoal-500">Submitted</p>
            <p className="font-mono text-xs text-charcoal-700 mt-0.5 tabular-nums">
              {formatFirestoreTimestamp(enquiry.createdAt)}
            </p>
            <p className="text-xs text-gold-700 font-medium mt-1">{enquiry.subject}</p>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-charcoal-500 mb-1.5">Guest Message</p>
          <div className="p-4 rounded-lg bg-sand-100 border border-sand-200 text-sm text-charcoal-800 leading-relaxed whitespace-pre-line">
            {enquiry.message}
          </div>
        </div>

        <form onSubmit={(e) => void handleSave(e)} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">
              Enquiry Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as EnquiryStatus)}
              className="w-full sm:w-56 px-3.5 py-2 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
            >
              <option value="new">New</option>
              <option value="read">Read</option>
              <option value="replied">Replied</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">
              Internal Follow-Up / Reply Notes
            </label>
            <textarea
              rows={3}
              maxLength={2000}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Record callback summary, quote shared, or follow-up date..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600 resize-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-sand-200">
            <a
              href={`mailto:${enquiry.email}?subject=Re: ${encodeURIComponent(enquiry.subject)}`}
              className="text-xs font-medium text-sage-800 hover:text-gold-700 underline"
            >
              Reply via Email ({enquiry.email})
            </a>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-sand-300 text-sm text-charcoal-700 hover:bg-sand-100"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 disabled:opacity-60"
              >
                {saving && <Loader2 size={15} className="animate-spin" />}
                Save Status & Notes
              </button>
            </div>
          </div>
        </form>
      </div>
    </ModalShell>
  );
}
