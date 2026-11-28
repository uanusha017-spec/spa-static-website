import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { useApp } from '../context/AppContext';
import { BUSINESS_INFO } from '../data/seedData';
import { createEnquiry } from '../lib/dataService';

export function ContactPage() {
  const { navigate } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 5) {
      setErrorMsg('Please enter a brief message so we can assist you.');
      return;
    }

    setSending(true);
    try {
      await createEnquiry({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: subject.trim() || 'General Spa Enquiry',
        message: message.trim(),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      console.error(err);
      setErrorMsg('Could not submit your enquiry right now. Please try again shortly.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="pt-16 lg:pt-[72px]">
      <section className="py-16 lg:py-20 bg-sage-900 text-sand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            light
            eyebrow="Get in Touch"
            title="We’d love to hear from you"
            subtitle="Have a question about a treatment, group booking, or physiotherapy consultation? Send an enquiry directly to our team."
          />
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-sand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Left: Spa Details */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h2 className="font-serif text-3xl font-semibold text-charcoal-900">
                  Visit Our Spa
                </h2>
                <p className="mt-2 text-sm text-charcoal-600 leading-relaxed">
                  Walk-ins are welcome based on suite availability, or reserve online to guarantee
                  your preferred therapist.
                </p>
              </div>

              <div className="divide-y divide-sand-200 border-y border-sand-200">
                <div className="py-4 flex items-start gap-4">
                  <MapPin size={18} className="text-sage-700 shrink-0 mt-1" />
                  <div>
                    <p className="text-xs font-medium text-charcoal-500">Address</p>
                    <p className="text-sm text-charcoal-900 mt-0.5 leading-relaxed">
                      {BUSINESS_INFO.address}
                    </p>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-4">
                  <Phone size={18} className="text-sage-700 shrink-0 mt-1" />
                  <div>
                    <p className="text-xs font-medium text-charcoal-500">Phone</p>
                    <a
                      href={`tel:${BUSINESS_INFO.phone.replace(/\s/g, '')}`}
                      className="text-sm text-charcoal-900 hover:text-gold-700 transition-colors mt-0.5 block tabular-nums"
                    >
                      {BUSINESS_INFO.phone}
                    </a>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-4">
                  <Mail size={18} className="text-sage-700 shrink-0 mt-1" />
                  <div>
                    <p className="text-xs font-medium text-charcoal-500">Email</p>
                    <a
                      href={`mailto:${BUSINESS_INFO.email}`}
                      className="text-sm text-charcoal-900 hover:text-gold-700 transition-colors mt-0.5 block"
                    >
                      {BUSINESS_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-4">
                  <Clock size={18} className="text-sage-700 shrink-0 mt-1" />
                  <div className="flex-1">
                    <p className="text-xs font-medium text-charcoal-500">Business Hours</p>
                    <ul className="mt-2 space-y-1.5">
                      {BUSINESS_INFO.hours.map((row) => (
                        <li
                          key={row.day}
                          className="flex items-center justify-between gap-4 text-sm text-charcoal-800"
                        >
                          <span>{row.day}</span>
                          <span className="text-charcoal-500 tabular-nums">{row.time}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-sage-900 text-sand-50">
                <h3 className="font-serif text-2xl font-semibold">Prefer to book online?</h3>
                <p className="mt-1.5 text-sm text-sand-200 leading-relaxed">
                  Choose your treatment, practitioner, and time slot instantly.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('booking')}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gold-500 text-charcoal-950 text-sm font-semibold hover:bg-gold-400 transition-colors"
                >
                  <Calendar size={15} />
                  Book Appointment
                </button>
              </div>
            </div>

            {/* Right: Contact Enquiry Form (Stored in Admin Panel) */}
            <div className="lg:col-span-7">
              <div className="bg-sand-100 border border-sand-200 rounded-xl p-6 sm:p-8 lg:p-10">
                <h2 className="font-serif text-3xl font-semibold text-charcoal-900">
                  Send an Enquiry
                </h2>
                <p className="mt-1.5 text-sm text-charcoal-600">
                  Every message is logged directly with our Dharwad front desk so we can follow up
                  promptly.
                </p>

                {submitted ? (
                  <div className="py-12 text-center">
                    <div className="w-14 h-14 rounded-full bg-sage-100 text-sage-700 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle2 size={28} />
                    </div>
                    <h3 className="font-serif text-2xl font-semibold text-charcoal-900">
                      Enquiry Saved & Sent
                    </h3>
                    <p className="mt-2 text-sm text-charcoal-600 max-w-md mx-auto leading-relaxed">
                      Thank you for reaching out. Your enquiry has been recorded in our reception
                      inbox and our team will respond shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-6 px-5 py-2.5 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 transition-colors"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={(e) => void handleSubmit(e)} className="mt-7 space-y-5">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="enq-name"
                          className="block text-sm font-medium text-charcoal-700 mb-1.5"
                        >
                          Your Name *
                        </label>
                        <input
                          id="enq-name"
                          type="text"
                          required
                          maxLength={100}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Anjali Deshmukh"
                          className="w-full px-4 py-2.5 rounded-lg bg-sand-50 border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="enq-phone"
                          className="block text-sm font-medium text-charcoal-700 mb-1.5"
                        >
                          Phone Number
                        </label>
                        <input
                          id="enq-phone"
                          type="tel"
                          maxLength={30}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full px-4 py-2.5 rounded-lg bg-sand-50 border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="enq-email"
                          className="block text-sm font-medium text-charcoal-700 mb-1.5"
                        >
                          Email Address *
                        </label>
                        <input
                          id="enq-email"
                          type="email"
                          required
                          maxLength={150}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="anjali@example.com"
                          className="w-full px-4 py-2.5 rounded-lg bg-sand-50 border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="enq-subject"
                          className="block text-sm font-medium text-charcoal-700 mb-1.5"
                        >
                          Subject *
                        </label>
                        <input
                          id="enq-subject"
                          type="text"
                          required
                          maxLength={160}
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder="Couples package / Physiotherapy enquiry"
                          className="w-full px-4 py-2.5 rounded-lg bg-sand-50 border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="enq-message"
                        className="block text-sm font-medium text-charcoal-700 mb-1.5"
                      >
                        Message *
                      </label>
                      <textarea
                        id="enq-message"
                        required
                        rows={5}
                        maxLength={3000}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell us how we can help you..."
                        className="w-full px-4 py-2.5 rounded-lg bg-sand-50 border border-sand-200 text-sm focus:outline-none focus:border-sage-600 resize-none"
                      />
                    </div>

                    {errorMsg && (
                      <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-2.5 rounded-lg">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={sending}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 transition-colors disabled:opacity-60"
                    >
                      {sending ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          Sending Enquiry...
                        </>
                      ) : (
                        <>
                          <Send size={16} />
                          Send Message
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
