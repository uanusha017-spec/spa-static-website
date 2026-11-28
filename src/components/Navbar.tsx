import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { RouteName } from '../types';

const NAV_ITEMS: Array<{ label: string; route: RouteName }> = [
  { label: 'Services', route: 'services' },
  { label: 'Team', route: 'staff' },
  { label: 'Gallery', route: 'gallery' },
  { label: 'Blog', route: 'blog' },
  { label: 'About', route: 'about' },
  { label: 'Contact', route: 'contact' },
  { label: 'Admin', route: 'admin' },
];

export function Navbar() {
  const { route, navigate, isAdmin } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isOverlayHero = route === 'home' && !scrolled && !mobileOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (target: RouteName) => {
    setMobileOpen(false);
    if (target === 'admin' && !isAdmin) {
      navigate('admin-login');
      return;
    }
    navigate(target);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        isOverlayHero
          ? 'bg-charcoal-950/35 backdrop-blur-sm border-b border-sand-50/10'
          : 'bg-sand-50/95 backdrop-blur-md border-b border-sand-200'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16 lg:h-[72px]">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`font-serif text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-500 ${
              isOverlayHero ? 'text-sand-50' : 'text-charcoal-900'
            }`}
          >
            Unique Beauty
          </button>

          {/* Zone 2: Clean single-line text links */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const active =
                route === item.route || (item.route === 'admin' && route === 'admin-login');
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-500 ${
                    active
                      ? isOverlayHero
                        ? 'text-gold-300 border-gold-400'
                        : 'text-sage-800 border-gold-500'
                      : isOverlayHero
                        ? 'text-sand-100 border-transparent hover:text-gold-300 hover:border-gold-300/60'
                        : 'text-charcoal-700 border-transparent hover:text-sage-800 hover:border-sage-700/40'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('booking')}
              className="hidden lg:inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium whitespace-nowrap shrink-0 hover:bg-sage-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
            >
              Book Now
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className={`lg:hidden w-11 h-11 inline-flex items-center justify-center rounded-lg transition-colors ${
                isOverlayHero
                  ? 'text-sand-50 hover:bg-sand-50/15'
                  : 'text-charcoal-800 hover:bg-sand-200/60'
              }`}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-sand-50 border-t border-sand-200">
          <nav className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-1" aria-label="Mobile navigation">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className={`text-left px-3 py-3 rounded-lg text-sm font-medium ${
                route === 'home' ? 'bg-sage-100 text-sage-900' : 'text-charcoal-700 hover:bg-sand-100'
              }`}
            >
              Home
            </button>
            {NAV_ITEMS.map((item) => {
              const active =
                route === item.route || (item.route === 'admin' && route === 'admin-login');
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`text-left px-3 py-3 rounded-lg text-sm font-medium ${
                    active ? 'bg-sage-100 text-sage-900' : 'text-charcoal-700 hover:bg-sand-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('booking')}
              className="mt-2 w-full py-3 px-4 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 transition-colors"
            >
              Book Appointment
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
