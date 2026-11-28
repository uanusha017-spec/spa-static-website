import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  DEFAULT_BLOGS,
  DEFAULT_GALLERY,
  DEFAULT_REVIEWS,
  DEFAULT_SERVICES,
  DEFAULT_STAFF,
  slugify,
} from '../data/seedData';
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
  ReviewItem,
  ServiceCategory,
  ServiceItem,
  StaffMember,
} from '../types';
import { BOOTSTRAPPED_ADMIN_EMAIL, db, handleFirestoreError, OperationType } from './firebase';

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${rand}`;
}

function clampString(val: string, maxLen: number): string {
  return (val || '').trim().slice(0, maxLen);
}

export async function checkIsAdmin(uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  if (!emailVerified) return false;
  if (email && email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

// --- Public Read Helpers (fallback gracefully to seed data before first admin seed) ---

export async function fetchPublicServices(): Promise<{ items: ServiceItem[]; fromFirestore: boolean }> {
  try {
    const q = query(collection(db, 'services'), orderBy('sort_order', 'asc'));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: DEFAULT_SERVICES, fromFirestore: false };
    }
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }));
    return { items, fromFirestore: true };
  } catch (error) {
    console.warn('Services read fallback:', error);
    return { items: DEFAULT_SERVICES, fromFirestore: false };
  }
}

export async function fetchPublicStaff(): Promise<{ items: StaffMember[]; fromFirestore: boolean }> {
  try {
    const q = query(collection(db, 'staff'), orderBy('sort_order', 'asc'));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: DEFAULT_STAFF, fromFirestore: false };
    }
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StaffMember, 'id'>) }));
    return { items, fromFirestore: true };
  } catch (error) {
    console.warn('Staff read fallback:', error);
    return { items: DEFAULT_STAFF, fromFirestore: false };
  }
}

export async function fetchPublicBlogs(): Promise<{ items: BlogPost[]; fromFirestore: boolean }> {
  try {
    // Strictly query status == 'published' to satisfy Firestore security rules for public visitors
    const q = query(collection(db, 'blogs'), where('status', '==', 'published'));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: DEFAULT_BLOGS, fromFirestore: false };
    }
    const items = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) }))
      .sort((a, b) => b.published_date.localeCompare(a.published_date));
    return { items, fromFirestore: true };
  } catch (error) {
    console.warn('Blogs read fallback:', error);
    return { items: DEFAULT_BLOGS, fromFirestore: false };
  }
}

export async function fetchPublicGallery(): Promise<{ items: GalleryItem[]; fromFirestore: boolean }> {
  try {
    const q = query(collection(db, 'gallery'), orderBy('sort_order', 'asc'));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: DEFAULT_GALLERY, fromFirestore: false };
    }
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }));
    return { items, fromFirestore: true };
  } catch (error) {
    console.warn('Gallery read fallback:', error);
    return { items: DEFAULT_GALLERY, fromFirestore: false };
  }
}

export async function fetchPublicReviews(): Promise<{ items: ReviewItem[]; fromFirestore: boolean }> {
  try {
    const snap = await getDocs(collection(db, 'reviews'));
    if (snap.empty) {
      return { items: DEFAULT_REVIEWS, fromFirestore: false };
    }
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewItem, 'id'>) }));
    return { items, fromFirestore: true };
  } catch (error) {
    console.warn('Reviews read fallback:', error);
    return { items: DEFAULT_REVIEWS, fromFirestore: false };
  }
}

// --- Public Submissions (Bookings & Contact Enquiries) ---

export interface CreateBookingInput {
  service_id: string;
  service_name: string;
  service_price: number;
  staff_id: string;
  staff_name: string;
  booking_date: string;
  booking_time: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  notes: string;
  status?: BookingStatus;
}

export async function createBooking(input: CreateBookingInput): Promise<string> {
  const id = makeId('bk');
  const path = `bookings/${id}`;
  const payload = {
    service_id: clampString(input.service_id, 128),
    service_name: clampString(input.service_name, 120),
    service_price: Math.max(0, Math.min(100000, Number(input.service_price) || 0)),
    staff_id: clampString(input.staff_id, 128),
    staff_name: clampString(input.staff_name, 100),
    booking_date: clampString(input.booking_date, 20),
    booking_time: clampString(input.booking_time, 10),
    client_name: clampString(input.client_name, 100),
    client_email: clampString(input.client_email, 150),
    client_phone: clampString(input.client_phone, 30),
    notes: clampString(input.notes, 1000),
    status: input.status ?? 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'bookings', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface CreateEnquiryInput {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export async function createEnquiry(input: CreateEnquiryInput): Promise<string> {
  const id = makeId('enq');
  const path = `enquiries/${id}`;
  const payload = {
    name: clampString(input.name, 100),
    email: clampString(input.email, 150),
    phone: clampString(input.phone, 30),
    subject: clampString(input.subject || 'General Enquiry', 160),
    message: clampString(input.message, 3000),
    status: 'new' as EnquiryStatus,
    admin_notes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'enquiries', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Admin Seed Helper ---

export async function seedCatalogToFirestore(): Promise<void> {
  const [svcSnap, staffSnap, blogSnap, galSnap, revSnap] = await Promise.all([
    getDocs(collection(db, 'services')),
    getDocs(collection(db, 'staff')),
    getDocs(collection(db, 'blogs')),
    getDocs(collection(db, 'gallery')),
    getDocs(collection(db, 'reviews')),
  ]);

  const ops: Promise<void>[] = [];

  if (svcSnap.empty) {
    for (const s of DEFAULT_SERVICES) {
      const { id, ...rest } = s;
      ops.push(
        setDoc(doc(db, 'services', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }
  }

  if (staffSnap.empty) {
    for (const st of DEFAULT_STAFF) {
      const { id, ...rest } = st;
      ops.push(
        setDoc(doc(db, 'staff', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }
  }

  if (blogSnap.empty) {
    for (const b of DEFAULT_BLOGS) {
      const { id, ...rest } = b;
      ops.push(
        setDoc(doc(db, 'blogs', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }
  }

  if (galSnap.empty) {
    for (const g of DEFAULT_GALLERY) {
      const { id, ...rest } = g;
      ops.push(
        setDoc(doc(db, 'gallery', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }
  }

  if (revSnap.empty) {
    for (const r of DEFAULT_REVIEWS) {
      const { id, ...rest } = r;
      ops.push(
        setDoc(doc(db, 'reviews', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }
  }

  try {
    await Promise.all(ops);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed-catalog');
  }
}

// --- Admin CRUD: Services ---

export interface ServiceFormInput {
  name: string;
  category: ServiceCategory;
  description: string;
  duration_minutes: number;
  price: number;
  image_url: string;
  is_featured: boolean;
  sort_order: number;
}

export async function saveService(input: ServiceFormInput, existingId?: string): Promise<string> {
  const id = existingId || makeId('svc');
  const path = `services/${id}`;
  const clean = {
    name: clampString(input.name, 120),
    category: input.category,
    description: clampString(input.description, 1000),
    duration_minutes: Math.max(15, Math.min(360, Number(input.duration_minutes) || 60)),
    price: Math.max(0, Math.min(100000, Number(input.price) || 0)),
    image_url: clampString(input.image_url, 500),
    is_featured: Boolean(input.is_featured),
    sort_order: Math.max(0, Math.min(1000, Number(input.sort_order) || 1)),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'services', id), clean);
    } else {
      await setDoc(doc(db, 'services', id), { ...clean, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeService(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
  }
}

// --- Admin CRUD: Staff ---

export interface StaffFormInput {
  name: string;
  role: string;
  experience_years: number;
  rating: number;
  bio: string;
  specialties: string[];
  image_url: string;
  sort_order: number;
}

export async function saveStaff(input: StaffFormInput, existingId?: string): Promise<string> {
  const id = existingId || makeId('staff');
  const path = `staff/${id}`;
  const cleanSpecialties = input.specialties
    .map((s) => clampString(s, 60))
    .filter(Boolean)
    .slice(0, 8);

  const clean = {
    name: clampString(input.name, 100),
    role: clampString(input.role, 100),
    experience_years: Math.max(0, Math.min(60, Number(input.experience_years) || 1)),
    rating: Math.max(1, Math.min(5, Number(input.rating) || 4.8)),
    bio: clampString(input.bio, 1000),
    specialties: cleanSpecialties,
    image_url: clampString(input.image_url, 500),
    sort_order: Math.max(0, Math.min(1000, Number(input.sort_order) || 1)),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'staff', id), clean);
    } else {
      await setDoc(doc(db, 'staff', id), { ...clean, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeStaff(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'staff', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `staff/${id}`);
  }
}

// --- Admin CRUD: Blogs ---

export interface BlogFormInput {
  title: string;
  slug: string;
  category: BlogCategory;
  excerpt: string;
  content: string;
  author: string;
  read_time: string;
  image_url: string;
  status: BlogStatus;
  published_date: string;
}

export async function saveBlog(input: BlogFormInput, existingId?: string): Promise<string> {
  const id = existingId || makeId('blog');
  const path = `blogs/${id}`;
  const finalSlug = slugify(input.slug || input.title) || `post-${Date.now()}`;

  const clean = {
    title: clampString(input.title, 160),
    slug: clampString(finalSlug, 160),
    category: input.category,
    excerpt: clampString(input.excerpt, 400),
    content: clampString(input.content, 15000),
    author: clampString(input.author, 100),
    read_time: clampString(input.read_time || '4 min read', 30),
    image_url: clampString(input.image_url, 500),
    status: input.status,
    published_date: clampString(
      input.published_date ||
        new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      40
    ),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'blogs', id), clean);
    } else {
      await setDoc(doc(db, 'blogs', id), { ...clean, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeBlog(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'blogs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `blogs/${id}`);
  }
}

// --- Admin CRUD: Gallery ---

export interface GalleryFormInput {
  title: string;
  category: GalleryCategory;
  image_url: string;
  sort_order: number;
}

export async function saveGalleryItem(input: GalleryFormInput, existingId?: string): Promise<string> {
  const id = existingId || makeId('gal');
  const path = `gallery/${id}`;
  const clean = {
    title: clampString(input.title, 120),
    category: input.category,
    image_url: clampString(input.image_url, 500),
    sort_order: Math.max(0, Math.min(1000, Number(input.sort_order) || 1)),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'gallery', id), clean);
    } else {
      await setDoc(doc(db, 'gallery', id), { ...clean, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeGalleryItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
  }
}

// --- Admin CRUD: Bookings ---

export async function updateBooking(
  id: string,
  updates: Partial<Omit<BookingRecord, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const path = `bookings/${id}`;
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.service_id !== undefined) clean.service_id = clampString(updates.service_id, 128);
  if (updates.service_name !== undefined) clean.service_name = clampString(updates.service_name, 120);
  if (updates.service_price !== undefined)
    clean.service_price = Math.max(0, Math.min(100000, Number(updates.service_price) || 0));
  if (updates.staff_id !== undefined) clean.staff_id = clampString(updates.staff_id, 128);
  if (updates.staff_name !== undefined) clean.staff_name = clampString(updates.staff_name, 100);
  if (updates.booking_date !== undefined) clean.booking_date = clampString(updates.booking_date, 20);
  if (updates.booking_time !== undefined) clean.booking_time = clampString(updates.booking_time, 10);
  if (updates.client_name !== undefined) clean.client_name = clampString(updates.client_name, 100);
  if (updates.client_email !== undefined) clean.client_email = clampString(updates.client_email, 150);
  if (updates.client_phone !== undefined) clean.client_phone = clampString(updates.client_phone, 30);
  if (updates.notes !== undefined) clean.notes = clampString(updates.notes, 1000);
  if (updates.status !== undefined) clean.status = updates.status;

  try {
    await updateDoc(doc(db, 'bookings', id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeBooking(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'bookings', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `bookings/${id}`);
  }
}

// --- Admin CRUD: Contact Enquiries ---

export async function updateEnquiry(
  id: string,
  updates: { status?: EnquiryStatus; admin_notes?: string }
): Promise<void> {
  const path = `enquiries/${id}`;
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.status !== undefined) clean.status = updates.status;
  if (updates.admin_notes !== undefined) clean.admin_notes = clampString(updates.admin_notes, 2000);

  try {
    await updateDoc(doc(db, 'enquiries', id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeEnquiry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'enquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `enquiries/${id}`);
  }
}

// --- Timestamp Formatting Utility ---

export function formatFirestoreTimestamp(ts: unknown): string {
  if (!ts) return 'Just now';
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    const date = (ts as { toDate: () => Date }).toDate();
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return 'Recent';
}
