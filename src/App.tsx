import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AppProvider, useApp } from './context/AppContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { BlogPage } from './pages/BlogPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { StaffPage } from './pages/StaffPage';

function AppShell() {
  const { route } = useApp();

  if (route === 'admin') {
    return <AdminDashboardPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-sand-50 text-charcoal-900">
      <Navbar />
      <main className="flex-1">
        {route === 'home' && <HomePage />}
        {route === 'services' && <ServicesPage />}
        {route === 'staff' && <StaffPage />}
        {route === 'booking' && <BookingPage />}
        {route === 'gallery' && <GalleryPage />}
        {route === 'blog' && <BlogPage />}
        {route === 'about' && <AboutPage />}
        {route === 'contact' && <ContactPage />}
        {route === 'admin-login' && <AdminLoginPage />}
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
