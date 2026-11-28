export type RouteName =
  | 'home'
  | 'services'
  | 'staff'
  | 'booking'
  | 'gallery'
  | 'blog'
  | 'about'
  | 'contact'
  | 'admin-login'
  | 'admin';

export interface RouteParams {
  service?: string;
  staff?: string;
  post?: string;
}

export type ServiceCategory = 'Massage' | 'Therapy' | 'Fitness' | 'Beauty' | 'Spa';
export type BlogCategory = 'Wellness' | 'Massage' | 'Skincare' | 'Physiotherapy' | 'Holistic Living';
export type GalleryCategory = 'Spa' | 'Massage' | 'Beauty' | 'Therapy';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type EnquiryStatus = 'new' | 'read' | 'replied' | 'archived';
export type BlogStatus = 'published' | 'draft';

export interface ServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  duration_minutes: number;
  price: number;
  image_url: string;
  is_featured: boolean;
  sort_order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  experience_years: number;
  rating: number;
  bio: string;
  specialties: string[];
  image_url: string;
  sort_order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BlogPost {
  id: string;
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
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  image_url: string;
  sort_order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookingRecord {
  id: string;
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
  status: BookingStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EnquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  admin_notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReviewItem {
  id: string;
  author_name: string;
  author_role: string;
  rating: number;
  comment: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
