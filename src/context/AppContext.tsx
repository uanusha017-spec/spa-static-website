import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import {
  DEFAULT_BLOGS,
  DEFAULT_GALLERY,
  DEFAULT_REVIEWS,
  DEFAULT_SERVICES,
  DEFAULT_STAFF,
} from '../data/seedData';
import {
  checkIsAdmin,
  fetchPublicBlogs,
  fetchPublicGallery,
  fetchPublicReviews,
  fetchPublicServices,
  fetchPublicStaff,
  seedCatalogToFirestore,
} from '../lib/dataService';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  BlogPost,
  BookingRecord,
  EnquiryRecord,
  GalleryItem,
  ReviewItem,
  RouteName,
  RouteParams,
  ServiceItem,
  StaffMember,
} from '../types';

interface AppContextValue {
  // Routing
  route: RouteName;
  params: RouteParams;
  navigate: (nextRoute: RouteName, nextParams?: RouteParams) => void;

  // Auth
  user: User | null;
  authLoading: boolean;
  isAdmin: boolean;
  authError: string | null;
  signInAdminWithGoogle: () => Promise<boolean>;
  signOutAdmin: () => Promise<void>;
  clearAuthError: () => void;

  // Public Catalog
  services: ServiceItem[];
  staff: StaffMember[];
  blogs: BlogPost[];
  gallery: GalleryItem[];
  reviews: ReviewItem[];
  catalogLoading: boolean;
  catalogSyncedToDb: boolean;
  refreshPublicCatalog: () => Promise<void>;
  syncDefaultCatalogNow: () => Promise<void>;

  // Admin Live Collections
  bookings: BookingRecord[];
  enquiries: EnquiryRecord[];
  adminBlogs: BlogPost[];
  adminServices: ServiceItem[];
  adminStaff: StaffMember[];
  adminGallery: GalleryItem[];
  adminLoading: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

function parseHash(): { route: RouteName; params: RouteParams } {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const normalized = (pathPart || '').toLowerCase().replace(/\/+$/, '');
  const search = new URLSearchParams(queryPart || '');
  const params: RouteParams = {};
  if (search.get('service')) params.service = search.get('service') || undefined;
  if (search.get('staff')) params.staff = search.get('staff') || undefined;
  if (search.get('post')) params.post = search.get('post') || undefined;

  switch (normalized) {
    case '':
    case 'home':
      return { route: 'home', params };
    case 'services':
      return { route: 'services', params };
    case 'staff':
    case 'team':
      return { route: 'staff', params };
    case 'booking':
    case 'book':
      return { route: 'booking', params };
    case 'gallery':
      return { route: 'gallery', params };
    case 'blog':
    case 'blogs':
      return { route: 'blog', params };
    case 'about':
      return { route: 'about', params };
    case 'contact':
      return { route: 'contact', params };
    case 'login':
    case 'admin/login':
    case 'admin-login':
      return { route: 'admin-login', params };
    case 'admin':
      return { route: 'admin', params };
    default:
      return { route: 'home', params };
  }
}

function buildHash(route: RouteName, params?: RouteParams): string {
  const path = route === 'home' ? '' : route === 'admin-login' ? 'admin/login' : route;
  const search = new URLSearchParams();
  if (params?.service) search.set('service', params.service);
  if (params?.staff) search.set('staff', params.staff);
  if (params?.post) search.set('post', params.post);
  const qs = search.toString();
  return `#/${path}${qs ? `?${qs}` : ''}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initial = parseHash();
  const [route, setRoute] = useState<RouteName>(initial.route);
  const [params, setParams] = useState<RouteParams>(initial.params);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [staff, setStaff] = useState<StaffMember[]>(DEFAULT_STAFF);
  const [blogs, setBlogs] = useState<BlogPost[]>(DEFAULT_BLOGS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [reviews, setReviews] = useState<ReviewItem[]>(DEFAULT_REVIEWS);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogSyncedToDb, setCatalogSyncedToDb] = useState(false);

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [adminBlogs, setAdminBlogs] = useState<BlogPost[]>([]);
  const [adminServices, setAdminServices] = useState<ServiceItem[]>([]);
  const [adminStaff, setAdminStaff] = useState<StaffMember[]>([]);
  const [adminGallery, setAdminGallery] = useState<GalleryItem[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);

  const navigate = useCallback((nextRoute: RouteName, nextParams?: RouteParams) => {
    const targetHash = buildHash(nextRoute, nextParams);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute(nextRoute);
    setParams(nextParams || {});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      setRoute(parsed.route);
      setParams(parsed.params);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const refreshPublicCatalog = useCallback(async () => {
    setCatalogLoading(true);
    const [svcRes, staffRes, blogRes, galRes, revRes] = await Promise.all([
      fetchPublicServices(),
      fetchPublicStaff(),
      fetchPublicBlogs(),
      fetchPublicGallery(),
      fetchPublicReviews(),
    ]);
    setServices(svcRes.items);
    setStaff(staffRes.items);
    setBlogs(blogRes.items);
    setGallery(galRes.items);
    setReviews(revRes.items);
    setCatalogSyncedToDb(
      svcRes.fromFirestore || staffRes.fromFirestore || blogRes.fromFirestore || galRes.fromFirestore
    );
    setCatalogLoading(false);
  }, []);

  useEffect(() => {
    void refreshPublicCatalog();
  }, [refreshPublicCatalog]);

  const syncDefaultCatalogNow = useCallback(async () => {
    await seedCatalogToFirestore();
    await refreshPublicCatalog();
  }, [refreshPublicCatalog]);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthLoading(false);
        return;
      }
      const adminOk = await checkIsAdmin(nextUser.uid, nextUser.email, nextUser.emailVerified);
      setIsAdmin(adminOk);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Auto-seed default spa catalog on first admin login if Firestore is empty
  useEffect(() => {
    if (!isAdmin || catalogLoading) return;
    if (!catalogSyncedToDb) {
      void syncDefaultCatalogNow();
    }
  }, [isAdmin, catalogLoading, catalogSyncedToDb, syncDefaultCatalogNow]);

  // Attach real-time Firestore listeners ONLY when authenticated as verified Admin
  useEffect(() => {
    if (!isAdmin) {
      setBookings([]);
      setEnquiries([]);
      setAdminBlogs([]);
      setAdminServices([]);
      setAdminStaff([]);
      setAdminGallery([]);
      return;
    }

    setAdminLoading(true);
    let active = true;

    const unsubBookings = onSnapshot(
      query(collection(db, 'bookings'), orderBy('createdAt', 'desc')),
      (snap) => {
        if (!active) return;
        setBookings(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) })));
        setAdminLoading(false);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'bookings')
    );

    const unsubEnquiries = onSnapshot(
      query(collection(db, 'enquiries'), orderBy('createdAt', 'desc')),
      (snap) => {
        if (!active) return;
        setEnquiries(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EnquiryRecord, 'id'>) })));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'enquiries')
    );

    const unsubBlogs = onSnapshot(
      collection(db, 'blogs'),
      (snap) => {
        if (!active) return;
        const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) }));
        setAdminBlogs(rows);
        if (rows.length > 0) {
          setBlogs(rows.filter((b) => b.status === 'published'));
          setCatalogSyncedToDb(true);
        }
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'blogs')
    );

    const unsubServices = onSnapshot(
      query(collection(db, 'services'), orderBy('sort_order', 'asc')),
      (snap) => {
        if (!active) return;
        const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }));
        setAdminServices(rows);
        if (rows.length > 0) {
          setServices(rows);
          setCatalogSyncedToDb(true);
        }
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'services')
    );

    const unsubStaff = onSnapshot(
      query(collection(db, 'staff'), orderBy('sort_order', 'asc')),
      (snap) => {
        if (!active) return;
        const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StaffMember, 'id'>) }));
        setAdminStaff(rows);
        if (rows.length > 0) {
          setStaff(rows);
          setCatalogSyncedToDb(true);
        }
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'staff')
    );

    const unsubGallery = onSnapshot(
      query(collection(db, 'gallery'), orderBy('sort_order', 'asc')),
      (snap) => {
        if (!active) return;
        const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }));
        setAdminGallery(rows);
        if (rows.length > 0) {
          setGallery(rows);
          setCatalogSyncedToDb(true);
        }
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'gallery')
    );

    return () => {
      active = false;
      unsubBookings();
      unsubEnquiries();
      unsubBlogs();
      unsubServices();
      unsubStaff();
      unsubGallery();
    };
  }, [isAdmin]);

  const signInAdminWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const signedUser = cred.user;
      const adminOk = await checkIsAdmin(
        signedUser.uid,
        signedUser.email,
        signedUser.emailVerified
      );
      if (!adminOk) {
        setAuthError(
          `Signed in as ${signedUser.email || 'unknown account'}, which does not have administrator access for this spa portal.`
        );
        await signOut(auth);
        setIsAdmin(false);
        return false;
      }
      setIsAdmin(true);
      return true;
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to sign in with Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
      return false;
    }
  }, []);

  const signOutAdmin = useCallback(async () => {
    await signOut(auth);
    setIsAdmin(false);
    setUser(null);
    navigate('admin-login');
  }, [navigate]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <AppContext.Provider
      value={{
        route,
        params,
        navigate,
        user,
        authLoading,
        isAdmin,
        authError,
        signInAdminWithGoogle,
        signOutAdmin,
        clearAuthError,
        services,
        staff,
        blogs,
        gallery,
        reviews,
        catalogLoading,
        catalogSyncedToDb,
        refreshPublicCatalog,
        syncDefaultCatalogNow,
        bookings,
        enquiries,
        adminBlogs,
        adminServices,
        adminStaff,
        adminGallery,
        adminLoading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
