import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { useApp } from '../context/AppContext';
import {
  formatDisplayDate,
  formatDuration,
  formatINR,
  formatTime12h,
  TIME_SLOTS,
} from '../data/seedData';
import { createBooking } from '../lib/dataService';

const STEPS = ['Service', 'Therapist', 'Date & Time', 'Your Details'] as const;

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function BookingPage() {
  const { services, staff, params, navigate } = useApp();

  const [step, setStep] = useState(0);
  const [selectedServiceId, setSelectedServiceId] = useState(params.service || '');
  const [selectedStaffId, setSelectedStaffId] = useState(params.staff || '');
  const [bookingDate, setBookingDate] = useState(getTodayIso());
  const [bookingTime, setBookingTime] = useState('');

  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  useEffect(() => {
    if (params.service) setSelectedServiceId(params.service);
    if (params.staff) setSelectedStaffId(params.staff);
  }, [params.service, params.staff]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) || null,
    [services, selectedServiceId]
  );

  const selectedStaff = useMemo(
    () => staff.find((st) => st.id === selectedStaffId) || null,
    [staff, selectedStaffId]
  );

  const canProceed = (): boolean => {
    if (step === 0) return Boolean(selectedService);
    if (step === 1) return Boolean(selectedStaff);
    if (step === 2) return Boolean(bookingDate && bookingTime);
    if (step === 3) {
      return (
        clientName.trim().length >= 2 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail.trim()) &&
        clientPhone.trim().length >= 6
      );
    }
    return false;
  };

  const handleConfirm = async () => {
    if (!selectedService || !selectedStaff || !canProceed()) {
      setErrorMsg('Please complete all required fields with a valid email and phone number.');
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const bookingId = await createBooking({
        service_id: selectedService.id,
        service_name: selectedService.name,
        service_price: selectedService.price,
        staff_id: selectedStaff.id,
        staff_name: selectedStaff.name,
        booking_date: bookingDate,
        booking_time: bookingTime,
        client_name: clientName.trim(),
        client_email: clientEmail.trim(),
        client_phone: clientPhone.trim(),
        notes: notes.trim(),
        status: 'pending',
      });
      setConfirmedId(bookingId);
    } catch (err) {
      console.error(err);
      setErrorMsg('Unable to save your booking right now. Please try again in a moment.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetWizard = () => {
    setConfirmedId(null);
    setStep(0);
    setSelectedServiceId('');
    setSelectedStaffId('');
    setBookingDate(getTodayIso());
    setBookingTime('');
    setClientName('');
    setClientEmail('');
    setClientPhone('');
    setNotes('');
    setErrorMsg(null);
  };

  return (
    <div className="pt-16 lg:pt-[72px]">
      <section className="py-14 lg:py-16 bg-sage-900 text-sand-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            light
            eyebrow="Online Reservations"
            title="Book your appointment"
            subtitle="Select your preferred treatment, practitioner, and date. All bookings are stored directly with our front desk."
          />
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-sand-50 min-h-[70vh]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {confirmedId ? (
            <div className="bg-sand-100 border border-sand-200 rounded-xl p-8 sm:p-10 max-w-2xl mx-auto text-center">
              <div className="w-14 h-14 rounded-full bg-sage-100 text-sage-700 flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 size={30} />
              </div>
              <p className="text-xs font-mono text-gold-700 uppercase tracking-wider">
                Reference {confirmedId}
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-charcoal-900">
                Appointment Request Received
              </h2>
              <p className="mt-3 text-sm text-charcoal-600 leading-relaxed">
                Thank you, {clientName}. Your booking has been recorded and sent to our reception
                team for confirmation.
              </p>

              <div className="mt-7 p-5 rounded-lg bg-sand-50 border border-sand-200 text-left space-y-2.5 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-charcoal-500">Treatment</span>
                  <span className="font-medium text-charcoal-900">{selectedService?.name}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-charcoal-500">Therapist</span>
                  <span className="font-medium text-charcoal-900">{selectedStaff?.name}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-charcoal-500">Date & Time</span>
                  <span className="font-medium text-charcoal-900 tabular-nums">
                    {formatDisplayDate(bookingDate)} · {formatTime12h(bookingTime)}
                  </span>
                </div>
                <div className="flex justify-between gap-4 pt-2 border-t border-sand-200">
                  <span className="text-charcoal-500">Estimated Total</span>
                  <span className="font-serif text-xl font-semibold text-gold-700 tabular-nums">
                    {selectedService ? formatINR(selectedService.price) : ''}
                  </span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={resetWizard}
                  className="px-6 py-2.5 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 transition-colors"
                >
                  Book Another Session
                </button>
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="px-6 py-2.5 rounded-lg border border-sand-300 text-charcoal-700 text-sm font-medium hover:bg-sand-200/60 transition-colors"
                >
                  Return Home
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-sand-100 border border-sand-200 rounded-xl p-6 sm:p-8 lg:p-10">
              {/* Stepper */}
              <ol className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-8 border-b border-sand-200">
                {STEPS.map((label, idx) => {
                  const done = idx < step;
                  const active = idx === step;
                  return (
                    <li
                      key={label}
                      className={`flex items-center gap-2.5 text-sm ${
                        active
                          ? 'text-charcoal-900 font-medium'
                          : done
                            ? 'text-sage-700'
                            : 'text-charcoal-400'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono shrink-0 ${
                          done
                            ? 'bg-sage-700 text-sand-50'
                            : active
                              ? 'bg-gold-500 text-charcoal-950 font-semibold'
                              : 'bg-sand-200 text-charcoal-500'
                        }`}
                      >
                        {done ? <Check size={14} /> : idx + 1}
                      </span>
                      <span className="truncate">{label}</span>
                    </li>
                  );
                })}
              </ol>

              {/* Step 1: Select Service */}
              {step === 0 && (
                <div className="mt-8">
                  <h2 className="font-serif text-2xl font-semibold text-charcoal-900 mb-5">
                    01. Choose a treatment
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {services.map((service) => {
                      const active = service.id === selectedServiceId;
                      return (
                        <button
                          key={service.id}
                          type="button"
                          onClick={() => setSelectedServiceId(service.id)}
                          className={`text-left p-5 rounded-lg border transition-colors ${
                            active
                              ? 'bg-sage-700 text-sand-50 border-sage-700'
                              : 'bg-sand-50 text-charcoal-900 border-sand-200 hover:border-sage-600'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p
                                className={`text-xs ${
                                  active ? 'text-gold-300' : 'text-sage-700'
                                }`}
                              >
                                {service.category} · {formatDuration(service.duration_minutes)}
                              </p>
                              <p className="mt-1 font-serif text-xl font-semibold leading-snug">
                                {service.name}
                              </p>
                            </div>
                            <span
                              className={`font-serif text-xl font-semibold tabular-nums shrink-0 ${
                                active ? 'text-gold-300' : 'text-gold-700'
                              }`}
                            >
                              {formatINR(service.price)}
                            </span>
                          </div>
                          <p
                            className={`mt-2 text-xs leading-relaxed line-clamp-2 ${
                              active ? 'text-sand-200' : 'text-charcoal-600'
                            }`}
                          >
                            {service.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 2: Select Therapist */}
              {step === 1 && (
                <div className="mt-8">
                  <h2 className="font-serif text-2xl font-semibold text-charcoal-900 mb-5">
                    02. Choose your practitioner
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {staff.map((member) => {
                      const active = member.id === selectedStaffId;
                      return (
                        <button
                          key={member.id}
                          type="button"
                          onClick={() => setSelectedStaffId(member.id)}
                          className={`text-left p-5 rounded-lg border transition-colors ${
                            active
                              ? 'bg-sage-700 text-sand-50 border-sage-700'
                              : 'bg-sand-50 text-charcoal-900 border-sand-200 hover:border-sage-600'
                          }`}
                        >
                          <p className="font-serif text-xl font-semibold">{member.name}</p>
                          <p
                            className={`text-xs mt-0.5 ${
                              active ? 'text-gold-300' : 'text-gold-700'
                            }`}
                          >
                            {member.role}
                          </p>
                          <p
                            className={`mt-2 text-xs ${
                              active ? 'text-sand-200' : 'text-charcoal-600'
                            }`}
                          >
                            {member.experience_years} yrs experience ·{' '}
                            {member.specialties.join(', ')}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 3: Date & Time */}
              {step === 2 && (
                <div className="mt-8">
                  <h2 className="font-serif text-2xl font-semibold text-charcoal-900 mb-5">
                    03. Select date and time
                  </h2>
                  <div className="max-w-xs mb-6">
                    <label
                      htmlFor="booking-date"
                      className="block text-sm font-medium text-charcoal-700 mb-1.5"
                    >
                      Appointment Date
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      min={getTodayIso()}
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-sand-50 border border-sand-200 text-sm text-charcoal-900 focus:outline-none focus:border-sage-600 tabular-nums"
                    />
                  </div>

                  <p className="text-sm font-medium text-charcoal-700 mb-3">Available Time Slots</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                    {TIME_SLOTS.map((slot) => {
                      const active = bookingTime === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setBookingTime(slot)}
                          className={`py-2.5 px-3 rounded-lg text-xs font-medium tabular-nums border transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-sage-700 text-sand-50 border-sage-700'
                              : 'bg-sand-50 text-charcoal-700 border-sand-200 hover:border-sage-600'
                          }`}
                        >
                          {formatTime12h(slot)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 4: Client Details */}
              {step === 3 && (
                <div className="mt-8">
                  <h2 className="font-serif text-2xl font-semibold text-charcoal-900 mb-5">
                    04. Your contact details
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="bk-name"
                        className="block text-sm font-medium text-charcoal-700 mb-1.5"
                      >
                        Full Name *
                      </label>
                      <div className="relative">
                        <User
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400"
                        />
                        <input
                          id="bk-name"
                          type="text"
                          required
                          maxLength={100}
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          placeholder="Priya Kulkarni"
                          className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-sand-50 border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="bk-email"
                        className="block text-sm font-medium text-charcoal-700 mb-1.5"
                      >
                        Email Address *
                      </label>
                      <div className="relative">
                        <Mail
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400"
                        />
                        <input
                          id="bk-email"
                          type="email"
                          required
                          maxLength={150}
                          value={clientEmail}
                          onChange={(e) => setClientEmail(e.target.value)}
                          placeholder="priya@example.com"
                          className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-sand-50 border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="bk-phone"
                        className="block text-sm font-medium text-charcoal-700 mb-1.5"
                      >
                        Phone Number *
                      </label>
                      <div className="relative">
                        <Phone
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400"
                        />
                        <input
                          id="bk-phone"
                          type="tel"
                          required
                          maxLength={30}
                          value={clientPhone}
                          onChange={(e) => setClientPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-sand-50 border border-sand-200 text-sm focus:outline-none focus:border-sage-600"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="bk-notes"
                        className="block text-sm font-medium text-charcoal-700 mb-1.5"
                      >
                        Preferences or Notes (optional)
                      </label>
                      <textarea
                        id="bk-notes"
                        rows={3}
                        maxLength={1000}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Pressure preference, allergies, focus areas, or injury history..."
                        className="w-full px-4 py-2.5 rounded-lg bg-sand-50 border border-sand-200 text-sm focus:outline-none focus:border-sage-600 resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Live Summary Strip */}
              {(selectedService || selectedStaff || bookingTime) && (
                <div className="mt-8 pt-6 border-t border-sand-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-charcoal-600">
                    {selectedService && (
                      <span>
                        <strong className="text-charcoal-900">Service:</strong>{' '}
                        {selectedService.name}
                      </span>
                    )}
                    {selectedStaff && (
                      <span>
                        <strong className="text-charcoal-900">Therapist:</strong>{' '}
                        {selectedStaff.name}
                      </span>
                    )}
                    {bookingDate && (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar size={13} className="text-gold-700" />
                        {formatDisplayDate(bookingDate)}
                      </span>
                    )}
                    {bookingTime && (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock size={13} className="text-gold-700" />
                        {formatTime12h(bookingTime)}
                      </span>
                    )}
                  </div>
                  {selectedService && (
                    <div className="shrink-0 text-right">
                      <span className="text-xs text-charcoal-500 mr-2">Total</span>
                      <span className="font-serif text-2xl font-semibold text-gold-700 tabular-nums">
                        {formatINR(selectedService.price)}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {errorMsg && (
                <p className="mt-5 text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-3 rounded-lg">
                  {errorMsg}
                </p>
              )}

              {/* Navigation Buttons */}
              <div className="mt-8 pt-6 border-t border-sand-200 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => (step === 0 ? navigate('services') : setStep((s) => s - 1))}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-sm font-medium text-charcoal-700 hover:bg-sand-200/70 transition-colors"
                >
                  <ArrowLeft size={16} />
                  {step === 0 ? 'Cancel' : 'Back'}
                </button>

                {step < 3 ? (
                  <button
                    type="button"
                    disabled={!canProceed()}
                    onClick={() => setStep((s) => s + 1)}
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-sage-700 text-sand-50 text-sm font-medium hover:bg-sage-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Continue
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting || !canProceed()}
                    onClick={() => void handleConfirm()}
                    className="inline-flex items-center gap-2 px-7 py-2.5 rounded-lg bg-gold-500 text-charcoal-950 text-sm font-semibold hover:bg-gold-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Confirming...
                      </>
                    ) : (
                      <>
                        <Check size={16} />
                        Confirm Booking
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
