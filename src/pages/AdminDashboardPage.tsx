import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import {
  BlogFormModal,
  BookingFormModal,
  EnquiryDetailModal,
  GalleryFormModal,
  ServiceFormModal,
  StaffFormModal,
} from '../components/admin/AdminModals';
import { useApp } from '../context/AppContext';
import {
  BUSINESS_INFO,
  formatDisplayDate,
  formatDuration,
  formatINR,
  formatTime12h,
} from '../data/seedData';
import {
  formatFirestoreTimestamp,
  removeBlog,
  removeBooking,
  removeEnquiry,
  removeGalleryItem,
  removeService,
  removeStaff,
  updateBooking,
  updateEnquiry,
} from '../lib/dataService';
import type {
  BlogPost,
  BookingRecord,
  BookingStatus,
  EnquiryRecord,
  EnquiryStatus,
  GalleryItem,
  ServiceItem,
  StaffMember,
} from '../types';

type AdminTab =
  | 'overview'
  | 'bookings'
  | 'enquiries'
  | 'blogs'
  | 'services'
  | 'staff'
  | 'gallery';

const TAB_CONFIG: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'bookings', label: 'Bookings', icon: Calendar },
  { id: 'enquiries', label: 'Contact Enquiries', icon: Inbox },
  { id: 'blogs', label: 'Blogs', icon: BookOpen },
  { id: 'services', label: 'Services', icon: Sparkles },
  { id: 'staff', label: 'Team & Staff', icon: Users },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
];

const BOOKING_STATUS_TEXT: Record<BookingStatus, string> = {
  pending: 'text-amber-700',
  confirmed: 'text-emerald-700',
  completed: 'text-sage-800',
  cancelled: 'text-red-700',
};

const ENQUIRY_STATUS_TEXT: Record<EnquiryStatus, string> = {
  new: 'text-amber-700 font-semibold',
  read: 'text-charcoal-700',
  replied: 'text-emerald-700 font-medium',
  archived: 'text-charcoal-400',
};

export function AdminDashboardPage() {
  const {
    user,
    isAdmin,
    authLoading,
    navigate,
    signOutAdmin,
    bookings,
    enquiries,
    adminBlogs,
    adminServices,
    adminStaff,
    adminGallery,
    services,
    staff,
    blogs,
    gallery,
    adminLoading,
    catalogSyncedToDb,
    syncDefaultCatalogNow,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [bookingFilter, setBookingFilter] = useState<'all' | BookingStatus>('all');
  const [enquiryFilter, setEnquiryFilter] = useState<'all' | EnquiryStatus>('all');
  const [blogFilter, setBlogFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [syncing, setSyncing] = useState(false);

  // Modal states
  const [editingBlog, setEditingBlog] = useState<BlogPost | null | 'new'>(null);
  const [editingService, setEditingService] = useState<ServiceItem | null | 'new'>(null);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null | 'new'>(null);
  const [editingGallery, setEditingGallery] = useState<GalleryItem | null | 'new'>(null);
  const [editingBooking, setEditingBooking] = useState<BookingRecord | null | 'new'>(null);
  const [inspectingEnquiry, setInspectingEnquiry] = useState<EnquiryRecord | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    type: 'blog' | 'service' | 'staff' | 'gallery' | 'booking' | 'enquiry';
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Guard unauthenticated / non-admin access
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      navigate('admin-login');
    }
  }, [authLoading, isAdmin, navigate]);

  const effectiveServices = adminServices.length > 0 ? adminServices : services;
  const effectiveStaff = adminStaff.length > 0 ? adminStaff : staff;
  const effectiveBlogs = adminBlogs.length > 0 ? adminBlogs : blogs;
  const effectiveGallery = adminGallery.length > 0 ? adminGallery : gallery;

  const filteredBookings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return bookings.filter((b) => {
      const statusOk = bookingFilter === 'all' || b.status === bookingFilter;
      const textOk =
        !q ||
        b.client_name.toLowerCase().includes(q) ||
        b.client_email.toLowerCase().includes(q) ||
        b.service_name.toLowerCase().includes(q) ||
        b.staff_name.toLowerCase().includes(q);
      return statusOk && textOk;
    });
  }, [bookings, bookingFilter, searchTerm]);

  const filteredEnquiries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return enquiries.filter((e) => {
      const statusOk = enquiryFilter === 'all' || e.status === enquiryFilter;
      const textOk =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.subject.toLowerCase().includes(q) ||
        e.message.toLowerCase().includes(q);
      return statusOk && textOk;
    });
  }, [enquiries, enquiryFilter, searchTerm]);

  const filteredBlogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return effectiveBlogs.filter((b) => {
      const statusOk = blogFilter === 'all' || b.status === blogFilter;
      const textOk =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q);
      return statusOk && textOk;
    });
  }, [effectiveBlogs, blogFilter, searchTerm]);

  const filteredServices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return effectiveServices.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }, [effectiveServices, searchTerm]);

  const filteredStaff = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return effectiveStaff.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q)
    );
  }, [effectiveStaff, searchTerm]);

  const pendingBookingsCount = bookings.filter((b) => b.status === 'pending').length;
  const newEnquiriesCount = enquiries.filter((e) => e.status === 'new').length;
  const publishedBlogsCount = effectiveBlogs.filter((b) => b.status === 'published').length;

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      switch (confirmDelete.type) {
        case 'blog':
          await removeBlog(confirmDelete.id);
          break;
        case 'service':
          await removeService(confirmDelete.id);
          break;
        case 'staff':
          await removeStaff(confirmDelete.id);
          break;
        case 'gallery':
          await removeGalleryItem(confirmDelete.id);
          break;
        case 'booking':
          await removeBooking(confirmDelete.id);
          break;
        case 'enquiry':
          await removeEnquiry(confirmDelete.id);
          break;
      }
      setConfirmDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleSyncCatalog = async () => {
    setSyncing(true);
    try {
      await syncDefaultCatalogNow();
    } finally {
      setSyncing(false);
    }
  };

  if (authLoading || !isAdmin) {
    return (
      <div className="min-h-screen bg-sand-50 flex items-center justify-center">
        <Loader2 size={24} className="animate-spin text-sage-700" />
      </div>
    );
  }

  const activeLabel = TAB_CONFIG.find((t) => t.id === activeTab)?.label || 'Overview';

  const renderPrimaryAction = () => {
    switch (activeTab) {
      case 'blogs':
        return (
          <button
            type="button"
            onClick={() => setEditingBlog('new')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sage-700 text-sand-50 text-xs font-medium hover:bg-sage-800 whitespace-nowrap shrink-0"
          >
            <Plus size={15} />
            New Article
          </button>
        );
      case 'services':
        return (
          <button
            type="button"
            onClick={() => setEditingService('new')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sage-700 text-sand-50 text-xs font-medium hover:bg-sage-800 whitespace-nowrap shrink-0"
          >
            <Plus size={15} />
            Add Treatment
          </button>
        );
      case 'staff':
        return (
          <button
            type="button"
            onClick={() => setEditingStaff('new')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sage-700 text-sand-50 text-xs font-medium hover:bg-sage-800 whitespace-nowrap shrink-0"
          >
            <Plus size={15} />
            Add Practitioner
          </button>
        );
      case 'gallery':
        return (
          <button
            type="button"
            onClick={() => setEditingGallery('new')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sage-700 text-sand-50 text-xs font-medium hover:bg-sage-800 whitespace-nowrap shrink-0"
          >
            <Plus size={15} />
            Add Photo
          </button>
        );
      case 'bookings':
        return (
          <button
            type="button"
            onClick={() => setEditingBooking('new')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sage-700 text-sand-50 text-xs font-medium hover:bg-sage-800 whitespace-nowrap shrink-0"
          >
            <Plus size={15} />
            New Booking
          </button>
        );
      default:
        return (
          <button
            type="button"
            onClick={() => setEditingBlog('new')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sage-700 text-sand-50 text-xs font-medium hover:bg-sage-800 whitespace-nowrap shrink-0"
          >
            <Plus size={15} />
            Write Blog Post
          </button>
        );
    }
  };

  return (
    <div className="min-h-screen bg-sand-50 flex text-charcoal-900">
      {/* Desktop & Mobile Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-sage-900 text-sand-100 border-r border-sage-800 flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-6 h-16 flex items-center justify-between border-b border-sage-800">
          <div>
            <p className="font-serif text-xl font-semibold text-sand-50 leading-none">
              {BUSINESS_INFO.brandName}
            </p>
            <p className="text-[11px] text-gold-300 mt-1">Admin Workspace</p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-sand-200 hover:text-sand-50"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Admin sections">
          {TAB_CONFIG.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const count =
              item.id === 'bookings'
                ? bookings.length
                : item.id === 'enquiries'
                  ? enquiries.length
                  : item.id === 'blogs'
                    ? effectiveBlogs.length
                    : item.id === 'services'
                      ? effectiveServices.length
                      : item.id === 'staff'
                        ? effectiveStaff.length
                        : item.id === 'gallery'
                          ? effectiveGallery.length
                          : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSearchTerm('');
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm transition-colors ${
                  active
                    ? 'bg-sage-700 text-sand-50 font-medium'
                    : 'text-sand-200 hover:bg-sage-800/80 hover:text-sand-50'
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap">
                  <Icon size={16} />
                  {item.label}
                </span>
                {count !== null && (
                  <span className="font-mono text-xs text-sand-300 tabular-nums">{count}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sage-800 space-y-2">
          <div className="px-2 pb-2 text-xs text-sand-300 truncate">
            {user?.email || 'Administrator'}
          </div>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-sand-200 hover:bg-sage-800 transition-colors"
          >
            <ExternalLink size={14} />
            View Public Website
          </button>
          <button
            type="button"
            onClick={() => void signOutAdmin()}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-gold-300 hover:bg-sage-800 transition-colors"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-charcoal-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Contextual Bar */}
        <header className="sticky top-0 z-20 h-16 bg-sand-50/95 backdrop-blur-sm border-b border-sand-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-10 h-10 rounded-lg border border-sand-200 flex items-center justify-center text-charcoal-700"
              aria-label="Open sidebar"
            >
              <Menu size={18} />
            </button>
            <p className="text-sm text-charcoal-500 truncate">
              Admin <span aria-hidden="true">/</span>{' '}
              <span className="font-medium text-charcoal-900">{activeLabel}</span>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {!catalogSyncedToDb && (
              <button
                type="button"
                disabled={syncing}
                onClick={() => void handleSyncCatalog()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-sage-700 text-sage-800 text-xs font-medium hover:bg-sage-100 whitespace-nowrap"
              >
                <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
                Sync Default Data
              </button>
            )}
            {renderPrimaryAction()}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* --- OVERVIEW TAB --- */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Total Bookings',
                    value: bookings.length,
                    meta: `${pendingBookingsCount} pending review`,
                    action: () => setActiveTab('bookings'),
                  },
                  {
                    label: 'Contact Enquiries',
                    value: enquiries.length,
                    meta: `${newEnquiriesCount} unread messages`,
                    action: () => setActiveTab('enquiries'),
                  },
                  {
                    label: 'Blog Articles',
                    value: effectiveBlogs.length,
                    meta: `${publishedBlogsCount} published live`,
                    action: () => setActiveTab('blogs'),
                  },
                  {
                    label: 'Active Treatments',
                    value: effectiveServices.length,
                    meta: `${effectiveStaff.length} practitioners`,
                    action: () => setActiveTab('services'),
                  },
                ].map((kpi) => (
                  <button
                    key={kpi.label}
                    type="button"
                    onClick={kpi.action}
                    className="text-left p-5 rounded-xl bg-white border border-sand-200 hover:border-sage-600 transition-colors"
                  >
                    <p className="text-xs text-charcoal-500">{kpi.label}</p>
                    <p className="mt-2 font-mono text-3xl font-medium text-charcoal-900 tabular-nums">
                      {kpi.value}
                    </p>
                    <p className="mt-1 text-xs text-sage-700">{kpi.meta}</p>
                  </button>
                ))}
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                {/* Recent Bookings */}
                <section className="bg-white border border-sand-200 rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-sand-200 flex items-center justify-between">
                    <h2 className="font-serif text-xl font-semibold text-charcoal-900">
                      Recent Appointments
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('bookings')}
                      className="text-xs font-medium text-sage-800 hover:text-gold-700"
                    >
                      View all
                    </button>
                  </div>
                  {adminLoading ? (
                    <div className="p-6 text-xs text-charcoal-500">Loading appointments...</div>
                  ) : bookings.length === 0 ? (
                    <div className="p-8 text-center text-sm text-charcoal-500">
                      No appointments recorded yet. Bookings submitted from the website appear here
                      instantly.
                    </div>
                  ) : (
                    <div className="divide-y divide-sand-200">
                      {bookings.slice(0, 5).map((b) => (
                        <div
                          key={b.id}
                          className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-charcoal-900 truncate">
                              {b.client_name} · {b.service_name}
                            </p>
                            <p className="text-xs text-charcoal-500 font-mono tabular-nums mt-0.5">
                              {formatDisplayDate(b.booking_date)} · {formatTime12h(b.booking_time)}
                            </p>
                          </div>
                          <span
                            className={`text-xs capitalize shrink-0 ${BOOKING_STATUS_TEXT[b.status]}`}
                          >
                            {b.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Recent Contact Enquiries */}
                <section className="bg-white border border-sand-200 rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-sand-200 flex items-center justify-between">
                    <h2 className="font-serif text-xl font-semibold text-charcoal-900">
                      Recent Contact Enquiries
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('enquiries')}
                      className="text-xs font-medium text-sage-800 hover:text-gold-700"
                    >
                      Open inbox
                    </button>
                  </div>
                  {enquiries.length === 0 ? (
                    <div className="p-8 text-center text-sm text-charcoal-500">
                      No contact enquiries yet. Messages submitted on the Contact page are saved
                      here automatically.
                    </div>
                  ) : (
                    <div className="divide-y divide-sand-200">
                      {enquiries.slice(0, 5).map((enq) => (
                        <button
                          key={enq.id}
                          type="button"
                          onClick={() => setInspectingEnquiry(enq)}
                          className="w-full text-left px-5 py-3.5 hover:bg-sand-50 transition-colors flex items-start justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-charcoal-900 truncate">
                              {enq.name} — {enq.subject}
                            </p>
                            <p className="text-xs text-charcoal-500 truncate mt-0.5">
                              {enq.message}
                            </p>
                          </div>
                          <span
                            className={`text-xs capitalize shrink-0 ${ENQUIRY_STATUS_TEXT[enq.status]}`}
                          >
                            {enq.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}

          {/* --- BOOKINGS TAB --- */}
          {activeTab === 'bookings' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400"
                  />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search client, service, or therapist..."
                    className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
                  />
                </div>
                <div className="flex flex-wrap gap-1 p-1 bg-sand-100 border border-sand-200 rounded-lg">
                  {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setBookingFilter(st)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                        bookingFilter === st
                          ? 'bg-white text-charcoal-900 shadow-xs'
                          : 'text-charcoal-600 hover:text-charcoal-900'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-sand-200 rounded-xl overflow-x-auto">
                {filteredBookings.length === 0 ? (
                  <div className="p-12 text-center">
                    <p className="font-serif text-xl text-charcoal-800">No bookings found</p>
                    <p className="mt-1 text-xs text-charcoal-500">
                      Create a manual appointment or wait for guests to book online.
                    </p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-sand-200 text-xs text-charcoal-500 bg-sand-50">
                        <th className="py-3 px-4 font-medium">Guest</th>
                        <th className="py-3 px-4 font-medium">Treatment & Therapist</th>
                        <th className="py-3 px-4 font-medium">Schedule</th>
                        <th className="py-3 px-4 font-medium text-right">Amount</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand-200">
                      {filteredBookings.map((bk) => (
                        <tr key={bk.id} className="hover:bg-sand-50/70">
                          <td className="py-3.5 px-4">
                            <p className="font-medium text-charcoal-900">{bk.client_name}</p>
                            <p className="text-xs text-charcoal-500">
                              {bk.client_phone} · {bk.client_email}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="text-charcoal-900">{bk.service_name}</p>
                            <p className="text-xs text-charcoal-500">{bk.staff_name}</p>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-charcoal-700 whitespace-nowrap">
                            <div>{formatDisplayDate(bk.booking_date)}</div>
                            <div className="text-charcoal-500">{formatTime12h(bk.booking_time)}</div>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums text-charcoal-900">
                            {formatINR(bk.service_price)}
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              aria-label={`Status for ${bk.client_name}`}
                              value={bk.status}
                              onChange={(e) =>
                                void updateBooking(bk.id, {
                                  status: e.target.value as BookingStatus,
                                })
                              }
                              className={`text-xs font-medium bg-transparent border border-sand-200 rounded-md px-2 py-1 focus:outline-none focus:border-sage-600 ${BOOKING_STATUS_TEXT[bk.status]}`}
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setEditingBooking(bk)}
                              className="p-1.5 text-charcoal-500 hover:text-sage-800"
                              aria-label="Edit booking"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  type: 'booking',
                                  id: bk.id,
                                  label: `booking for ${bk.client_name}`,
                                })
                              }
                              className="p-1.5 text-charcoal-500 hover:text-red-700 ml-1"
                              aria-label="Delete booking"
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* --- CONTACT ENQUIRIES TAB --- */}
          {activeTab === 'enquiries' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400"
                  />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search sender, subject, or message..."
                    className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
                  />
                </div>
                <div className="flex flex-wrap gap-1 p-1 bg-sand-100 border border-sand-200 rounded-lg">
                  {(['all', 'new', 'read', 'replied', 'archived'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setEnquiryFilter(st)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                        enquiryFilter === st
                          ? 'bg-white text-charcoal-900 shadow-xs'
                          : 'text-charcoal-600 hover:text-charcoal-900'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-sand-200 rounded-xl overflow-x-auto">
                {filteredEnquiries.length === 0 ? (
                  <div className="p-12 text-center">
                    <p className="font-serif text-xl text-charcoal-800">
                      No contact enquiries stored yet
                    </p>
                    <p className="mt-1 text-xs text-charcoal-500">
                      When guests submit the form on the Contact page, their enquiries appear here
                      with status tracking and notes.
                    </p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-sand-200 text-xs text-charcoal-500 bg-sand-50">
                        <th className="py-3 px-4 font-medium">Sender</th>
                        <th className="py-3 px-4 font-medium">Subject & Message</th>
                        <th className="py-3 px-4 font-medium">Received</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand-200">
                      {filteredEnquiries.map((enq) => (
                        <tr key={enq.id} className="hover:bg-sand-50/70">
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <p className="font-medium text-charcoal-900">{enq.name}</p>
                            <p className="text-xs text-charcoal-500">{enq.email}</p>
                            {enq.phone && (
                              <p className="text-xs text-charcoal-400 tabular-nums">{enq.phone}</p>
                            )}
                          </td>
                          <td className="py-3.5 px-4 max-w-md">
                            <p className="font-medium text-charcoal-900">{enq.subject}</p>
                            <p className="text-xs text-charcoal-600 line-clamp-2 mt-0.5">
                              {enq.message}
                            </p>
                            {enq.admin_notes && (
                              <p className="text-xs text-sage-700 mt-1 truncate">
                                Note: {enq.admin_notes}
                              </p>
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-charcoal-500 whitespace-nowrap tabular-nums">
                            {formatFirestoreTimestamp(enq.createdAt)}
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              aria-label={`Enquiry status for ${enq.name}`}
                              value={enq.status}
                              onChange={(e) =>
                                void updateEnquiry(enq.id, {
                                  status: e.target.value as EnquiryStatus,
                                })
                              }
                              className={`text-xs bg-transparent border border-sand-200 rounded-md px-2 py-1 focus:outline-none focus:border-sage-600 ${ENQUIRY_STATUS_TEXT[enq.status]}`}
                            >
                              <option value="new">New</option>
                              <option value="read">Read</option>
                              <option value="replied">Replied</option>
                              <option value="archived">Archived</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setInspectingEnquiry(enq)}
                              className="text-xs font-medium text-sage-800 hover:text-gold-700 mr-3"
                            >
                              Inspect
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  type: 'enquiry',
                                  id: enq.id,
                                  label: `enquiry from ${enq.name}`,
                                })
                              }
                              className="p-1.5 text-charcoal-500 hover:text-red-700"
                              aria-label="Delete enquiry"
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* --- BLOGS CRUD TAB --- */}
          {activeTab === 'blogs' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400"
                  />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search blog articles..."
                    className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
                  />
                </div>
                <div className="flex gap-1 p-1 bg-sand-100 border border-sand-200 rounded-lg">
                  {(['all', 'published', 'draft'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setBlogFilter(st)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                        blogFilter === st
                          ? 'bg-white text-charcoal-900 shadow-xs'
                          : 'text-charcoal-600 hover:text-charcoal-900'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-sand-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-sand-200 text-xs text-charcoal-500 bg-sand-50">
                      <th className="py-3 px-4 font-medium">Article</th>
                      <th className="py-3 px-4 font-medium">Category</th>
                      <th className="py-3 px-4 font-medium">Author & Date</th>
                      <th className="py-3 px-4 font-medium">Status</th>
                      <th className="py-3 px-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-200">
                    {filteredBlogs.map((post) => (
                      <tr key={post.id} className="hover:bg-sand-50/70">
                        <td className="py-3.5 px-4 max-w-md">
                          <p className="font-medium text-charcoal-900">{post.title}</p>
                          <p className="text-xs text-charcoal-500 line-clamp-1 mt-0.5">
                            {post.excerpt}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-sage-800 whitespace-nowrap">
                          {post.category}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-charcoal-600 whitespace-nowrap">
                          <p>{post.author}</p>
                          <p className="text-charcoal-400">
                            {post.published_date} · {post.read_time}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                          <span
                            className={
                              post.status === 'published'
                                ? 'text-emerald-700 font-medium'
                                : 'text-amber-700 font-medium'
                            }
                          >
                            {post.status === 'published' ? 'Published' : 'Draft'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          {post.status === 'published' && (
                            <button
                              type="button"
                              onClick={() => navigate('blog', { post: post.slug })}
                              className="p-1.5 text-charcoal-500 hover:text-sage-800 mr-1"
                              aria-label="View live article"
                            >
                              <ExternalLink size={15} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setEditingBlog(post)}
                            className="p-1.5 text-charcoal-500 hover:text-sage-800"
                            aria-label="Edit article"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                type: 'blog',
                                id: post.id,
                                label: post.title,
                              })
                            }
                            className="p-1.5 text-charcoal-500 hover:text-red-700 ml-1"
                            aria-label="Delete article"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* --- SERVICES CRUD TAB --- */}
          {activeTab === 'services' && (
            <div className="space-y-5">
              <div className="relative max-w-sm">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400"
                />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search treatments..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
                />
              </div>

              <div className="bg-white border border-sand-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-sand-200 text-xs text-charcoal-500 bg-sand-50">
                      <th className="py-3 px-4 font-medium">Treatment</th>
                      <th className="py-3 px-4 font-medium">Category</th>
                      <th className="py-3 px-4 font-medium">Duration</th>
                      <th className="py-3 px-4 font-medium text-right">Price</th>
                      <th className="py-3 px-4 font-medium">Visibility</th>
                      <th className="py-3 px-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-200">
                    {filteredServices.map((svc) => (
                      <tr key={svc.id} className="hover:bg-sand-50/70">
                        <td className="py-3.5 px-4 max-w-md">
                          <p className="font-medium text-charcoal-900">{svc.name}</p>
                          <p className="text-xs text-charcoal-500 line-clamp-1 mt-0.5">
                            {svc.description}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-sage-800 whitespace-nowrap">
                          {svc.category}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-charcoal-600 whitespace-nowrap">
                          {formatDuration(svc.duration_minutes)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums font-medium text-charcoal-900 whitespace-nowrap">
                          {formatINR(svc.price)}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-charcoal-600 whitespace-nowrap">
                          {svc.is_featured ? 'Featured on Home' : 'Standard'}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setEditingService(svc)}
                            className="p-1.5 text-charcoal-500 hover:text-sage-800"
                            aria-label="Edit service"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                type: 'service',
                                id: svc.id,
                                label: svc.name,
                              })
                            }
                            className="p-1.5 text-charcoal-500 hover:text-red-700 ml-1"
                            aria-label="Delete service"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* --- STAFF CRUD TAB --- */}
          {activeTab === 'staff' && (
            <div className="space-y-5">
              <div className="relative max-w-sm">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400"
                />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search practitioners..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-white border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
                />
              </div>

              <div className="bg-white border border-sand-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-sand-200 text-xs text-charcoal-500 bg-sand-50">
                      <th className="py-3 px-4 font-medium">Practitioner</th>
                      <th className="py-3 px-4 font-medium">Specialties</th>
                      <th className="py-3 px-4 font-medium text-right">Experience</th>
                      <th className="py-3 px-4 font-medium text-right">Rating</th>
                      <th className="py-3 px-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-200">
                    {filteredStaff.map((member) => (
                      <tr key={member.id} className="hover:bg-sand-50/70">
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-charcoal-900">{member.name}</p>
                          <p className="text-xs text-charcoal-500">{member.role}</p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-charcoal-600">
                          {member.specialties.join(' · ')}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums text-charcoal-700 whitespace-nowrap">
                          {member.experience_years} yrs
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums text-gold-700 whitespace-nowrap">
                          {member.rating.toFixed(1)} / 5
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setEditingStaff(member)}
                            className="p-1.5 text-charcoal-500 hover:text-sage-800"
                            aria-label="Edit staff member"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                type: 'staff',
                                id: member.id,
                                label: member.name,
                              })
                            }
                            className="p-1.5 text-charcoal-500 hover:text-red-700 ml-1"
                            aria-label="Delete staff member"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* --- GALLERY CRUD TAB --- */}
          {activeTab === 'gallery' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {effectiveGallery.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-sand-200 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <SafeImage
                      src={item.image_url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-sage-700">{item.category}</p>
                      <p className="text-sm font-medium text-charcoal-900 truncate">{item.title}</p>
                    </div>
                    <div className="flex items-center shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingGallery(item)}
                        className="p-1.5 text-charcoal-500 hover:text-sage-800"
                        aria-label="Edit gallery photo"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            type: 'gallery',
                            id: item.id,
                            label: item.title,
                          })
                        }
                        className="p-1.5 text-charcoal-500 hover:text-red-700 ml-1"
                        aria-label="Delete gallery photo"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* CRUD Modals */}
      {editingBlog && (
        <BlogFormModal
          initial={editingBlog === 'new' ? null : editingBlog}
          onClose={() => setEditingBlog(null)}
        />
      )}
      {editingService && (
        <ServiceFormModal
          initial={editingService === 'new' ? null : editingService}
          nextOrder={effectiveServices.length + 1}
          onClose={() => setEditingService(null)}
        />
      )}
      {editingStaff && (
        <StaffFormModal
          initial={editingStaff === 'new' ? null : editingStaff}
          nextOrder={effectiveStaff.length + 1}
          onClose={() => setEditingStaff(null)}
        />
      )}
      {editingGallery && (
        <GalleryFormModal
          initial={editingGallery === 'new' ? null : editingGallery}
          nextOrder={effectiveGallery.length + 1}
          onClose={() => setEditingGallery(null)}
        />
      )}
      {editingBooking && (
        <BookingFormModal
          initial={editingBooking === 'new' ? null : editingBooking}
          services={effectiveServices}
          staff={effectiveStaff}
          onClose={() => setEditingBooking(null)}
        />
      )}
      {inspectingEnquiry && (
        <EnquiryDetailModal
          enquiry={inspectingEnquiry}
          onClose={() => setInspectingEnquiry(null)}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-950/65"
          onClick={() => setConfirmDelete(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Confirm deletion"
        >
          <div
            className="bg-sand-50 border border-sand-200 rounded-xl max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif text-2xl font-semibold text-charcoal-900">
              Confirm Deletion
            </h3>
            <p className="mt-2 text-sm text-charcoal-600 leading-relaxed">
              Permanently remove <strong>{confirmDelete.label}</strong>? This action cannot be
              undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-lg border border-sand-300 text-sm text-charcoal-700 hover:bg-sand-100"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-700 text-white text-sm font-medium hover:bg-red-800 disabled:opacity-60"
              >
                {deleting && <Loader2 size={14} className="animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
