import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BUSINESS_INFO } from '../data/seedData';
import type { RouteName } from '../types';

const FOOTER_LINKS: Array<{ label: string; route: RouteName }> = [
  { label: 'Home', route: 'home' },
  { label: 'Services', route: 'services' },
  { label: 'Our Team', route: 'staff' },
  { label: 'Gallery', route: 'gallery' },
  { label: 'Wellness Blog', route: 'blog' },
  { label: 'About Us', route: 'about' },
  { label: 'Book Appointment', route: 'booking' },
  { label: 'Contact', route: 'contact' },
  { label: 'Admin Portal', route: 'admin' },
];

export function Footer() {
  const { navigate, isAdmin } = useApp();

  const handleLink = (target: RouteName) => {
    if (target === 'admin' && !isAdmin) {
      navigate('admin-login');
      return;
    }
    navigate(target);
  };

  return (
    <footer className="bg-charcoal-950 text-sand-200 border-t border-charcoal-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <p className="font-serif text-2xl font-semibold text-sand-50">
              {BUSINESS_INFO.brandName}
            </p>
            <p className="text-xs tracking-[0.18em] text-gold-400 mt-1">
              Wellness & Unisex Spa · {BUSINESS_INFO.city}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-sand-300 max-w-xs">
              A tranquil unisex sanctuary in Vidyagiri offering therapeutic massage,
              physiotherapy, functional fitness, and botanical beauty care.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-sand-50 mb-4">Quick Links</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {FOOTER_LINKS.map((link) => (
                <li key={link.route}>
                  <button
                    type="button"
                    onClick={() => handleLink(link.route)}
                    className="text-sm text-sand-300 hover:text-gold-300 transition-colors text-left"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-sand-50 mb-4">Contact</h3>
            <ul className="space-y-3 text-sm text-sand-300">
              <li className="flex items-start gap-3">
                <MapPin size={16} className="shrink-0 text-gold-400 mt-0.5" />
                <span>{BUSINESS_INFO.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={16} className="shrink-0 text-gold-400" />
                <a
                  href={`tel:${BUSINESS_INFO.phone.replace(/\s/g, '')}`}
                  className="hover:text-gold-300 transition-colors tabular-nums"
                >
                  {BUSINESS_INFO.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={16} className="shrink-0 text-gold-400" />
                <a
                  href={`mailto:${BUSINESS_INFO.email}`}
                  className="hover:text-gold-300 transition-colors break-all"
                >
                  {BUSINESS_INFO.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Business Hours */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-sand-50 mb-4">Business Hours</h3>
            <ul className="space-y-3 text-sm text-sand-300">
              {BUSINESS_INFO.hours.map((row) => (
                <li key={row.day} className="flex items-start gap-3">
                  <Clock size={16} className="shrink-0 text-gold-400 mt-0.5" />
                  <div>
                    <p className="text-sand-100">{row.day}</p>
                    <p className="text-xs text-sand-400 tabular-nums mt-0.5">{row.time}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-charcoal-800 mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-sand-400">
          <p>
            © {new Date().getFullYear()} {BUSINESS_INFO.fullName}. All rights reserved.
          </p>
          <p>Vidyagiri, {BUSINESS_INFO.city}, Karnataka</p>
        </div>
      </div>
    </footer>
  );
}
