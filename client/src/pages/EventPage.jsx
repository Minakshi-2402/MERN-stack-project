import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { eventService, bookingService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AiAssistantModal from '../components/AiAssistantModal';
import {
  Calendar,
  Clock,
  MapPin,
  Ticket,
  Users,
  ShieldCheck,
  Sparkles,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle2,
  Lock,
  Loader2,
  Share2,
  Copy,
  Check,
  User,
  Mail,
  AlertTriangle,
} from 'lucide-react';

const EventPage = () => {
  const { eventCode } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Booking form state
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeEmail, setAttendeeEmail] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState(null);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await eventService.getEventByCode(eventCode);
        if (response.data?.success) {
          setEvent(response.data.event);
        } else {
          setError('Event not found or link has expired.');
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Unable to load event. Please verify the link.'
        );
      } finally {
        setLoading(false);
      }
    };

    if (eventCode) {
      fetchEvent();
    }
  }, [eventCode]);

  useEffect(() => {
    if (user) {
      setAttendeeName(user.name || '');
      setAttendeeEmail(user.email || '');
    }
  }, [user]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const handleBooking = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/event/${eventCode}` } } });
      return;
    }

    if (!attendeeName.trim() || !attendeeEmail.trim()) {
      setBookingError('Please enter attendee name and email');
      return;
    }

    setBookingLoading(true);
    setBookingError(null);

    try {
      const response = await bookingService.createBooking({
        eventId: event._id,
        numberOfTickets: ticketQuantity,
        attendeeName: attendeeName.trim(),
        attendeeEmail: attendeeEmail.trim(),
      });

      if (response.data?.success) {
        // Trigger celebratory confetti
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });

        const newBooking = response.data.booking;
        navigate(`/booking-success/${newBooking._id}`, {
          state: { booking: newBooking },
        });
      } else {
        setBookingError(response.data?.message || 'Booking failed');
      }
    } catch (err) {
      setBookingError(
        err.response?.data?.message || 'Booking failed. Please try again.'
      );
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <p className="text-sm text-gray-400">Loading private event details...</p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center px-4">
        <div className="max-w-md w-full glass-panel p-8 rounded-2xl border border-red-500/20 text-center">
          <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-400 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Private Event Not Found</h2>
          <p className="text-xs text-gray-400 mb-6">
            {error || 'This event link does not exist or may have been cancelled by the host.'}
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all"
          >
            Go to Homepage
          </Link>
        </div>
      </div>
    );
  }

  const isSoldOut = event.availableSeats <= 0;
  const isCancelled = event.status === 'cancelled';
  const totalAmount = ticketQuantity * (event.ticketPrice || 0);

  return (
    <div className="min-h-screen pb-20 pt-6 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Top Banner / Privacy Badge */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl glass-card border border-indigo-500/20">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-xs font-semibold text-indigo-300">
            Private Event Invitation: <span className="text-white font-mono">{event.eventCode}</span>
          </span>
        </div>

        <button
          onClick={handleCopyLink}
          className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
        >
          {linkCopied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Link Copied</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5" />
              <span>Share Link</span>
            </>
          )}
        </button>
      </div>

      {/* Main Grid: Left Details & Right Booking Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (Event Information) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Header Card */}
          <div className="glass-card rounded-2xl p-6 sm:p-8 border border-white/10">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {event.category || 'Special Event'}
              </span>
              {isCancelled ? (
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/30 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Cancelled
                </span>
              ) : isSoldOut ? (
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Sold Out
                </span>
              ) : (
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Tickets Available
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight leading-tight">
              {event.title}
            </h1>

            {/* Host info */}
            <div className="flex items-center gap-2 text-xs text-gray-400 pb-5 mb-5 border-b border-white/10">
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-[11px]">
                {event.organiser?.name?.charAt(0) || 'H'}
              </div>
              <div>
                <span className="text-gray-500">Hosted by </span>
                <span className="font-semibold text-gray-200">
                  {event.organiser?.name || 'Private Host'}
                </span>
              </div>
            </div>

            {/* Logistics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                <Calendar className="w-4 h-4 text-indigo-400 mt-0.5" />
                <div>
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Date</p>
                  <p className="font-bold text-white text-sm mt-0.5">{event.date}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                <Clock className="w-4 h-4 text-purple-400 mt-0.5" />
                <div>
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Time</p>
                  <p className="font-bold text-white text-sm mt-0.5">{event.time}</p>
                </div>
              </div>

              <div className="sm:col-span-2 flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                <MapPin className="w-4 h-4 text-pink-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Venue & Address</p>
                  <p className="font-bold text-white text-sm mt-0.5">{event.venue}</p>
                  <p className="text-gray-400 text-xs mt-0.5">{event.address}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Description Section */}
          <div className="glass-card rounded-2xl p-6 sm:p-8 border border-white/10">
            <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
              <Ticket className="w-4 h-4 text-indigo-400" />
              About this Event
            </h3>
            <div className="text-xs sm:text-sm text-gray-300 leading-relaxed whitespace-pre-line space-y-2">
              {event.description}
            </div>
          </div>

          {/* Rules & Guidelines */}
          {event.rules && event.rules.length > 0 && (
            <div className="glass-card rounded-2xl p-6 border border-white/10">
              <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Event Guidelines & Rules
              </h3>
              <ul className="space-y-2 text-xs text-gray-300">
                {event.rules.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 flex-shrink-0" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* FAQs Accordion */}
          {event.faqs && event.faqs.length > 0 && (
            <div className="glass-card rounded-2xl p-6 border border-white/10">
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                Frequently Asked Questions
              </h3>
              <div className="space-y-2">
                {event.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-white/5 border border-white/5 overflow-hidden transition-colors"
                  >
                    <button
                      onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                      className="w-full p-3.5 text-left text-xs font-semibold text-white flex items-center justify-between gap-3 hover:bg-white/5"
                    >
                      <span>{faq.question}</span>
                      {openFaqIndex === idx ? (
                        <ChevronUp className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      )}
                    </button>
                    {openFaqIndex === idx && (
                      <div className="p-3.5 pt-0 text-xs text-gray-300 border-t border-white/5 leading-relaxed bg-black/20">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column (Ticket Booking Card) */}
        <div className="lg:col-span-5">
          <div className="sticky top-20 glass-panel rounded-2xl p-6 sm:p-7 border border-indigo-500/30 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/10">
              <div>
                <p className="text-[11px] text-gray-400 uppercase font-semibold">Ticket Price</p>
                <p className="text-2xl font-extrabold text-white mt-0.5">
                  {event.ticketPrice === 0 ? (
                    <span className="text-emerald-400">Free Pass</span>
                  ) : (
                    `₹${event.ticketPrice?.toLocaleString('en-IN')}`
                  )}
                  <span className="text-xs font-normal text-gray-400 ml-1">/ person</span>
                </p>
              </div>

              <div className="text-right">
                <p className="text-[11px] text-gray-400 uppercase font-semibold">Available Seats</p>
                <p
                  className={`text-lg font-bold mt-0.5 ${
                    event.availableSeats < 10 ? 'text-amber-400' : 'text-emerald-400'
                  }`}
                >
                  {event.availableSeats}{' '}
                  <span className="text-xs text-gray-500 font-normal">/ {event.totalSeats}</span>
                </p>
              </div>
            </div>

            {bookingError && (
              <div className="mb-4 p-3 rounded-xl bg-red-950/50 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{bookingError}</span>
              </div>
            )}

            {isCancelled ? (
              <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-center text-xs text-red-300">
                <p className="font-bold mb-1">Event Cancelled</p>
                <p>This private event has been cancelled by the host.</p>
              </div>
            ) : isSoldOut ? (
              <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/30 text-center text-xs text-amber-300">
                <p className="font-bold mb-1">All Seats Reserved</p>
                <p>All allocated tickets for this private event have been booked.</p>
              </div>
            ) : (
              <form onSubmit={handleBooking} className="space-y-4">
                {/* Quantity selector */}
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Select Quantity
                  </label>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/10">
                    <button
                      type="button"
                      onClick={() => setTicketQuantity(Math.max(1, ticketQuantity - 1))}
                      disabled={ticketQuantity <= 1}
                      className="w-8 h-8 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-30 text-white font-bold flex items-center justify-center transition-colors"
                    >
                      -
                    </button>
                    <span className="text-sm font-bold text-white">
                      {ticketQuantity} {ticketQuantity === 1 ? 'Ticket' : 'Tickets'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setTicketQuantity(
                          Math.min(event.availableSeats, Math.min(10, ticketQuantity + 1))
                        )
                      }
                      disabled={ticketQuantity >= event.availableSeats || ticketQuantity >= 10}
                      className="w-8 h-8 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-30 text-white font-bold flex items-center justify-center transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Attendee Details */}
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Attendee Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="text"
                      required
                      placeholder="Your full name"
                      value={attendeeName}
                      onChange={(e) => setAttendeeName(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 text-xs rounded-xl glass-input text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Attendee Email (for ticket delivery)
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="email"
                      required
                      placeholder="your.email@domain.com"
                      value={attendeeEmail}
                      onChange={(e) => setAttendeeEmail(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 text-xs rounded-xl glass-input text-white"
                    />
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1.5 text-xs">
                  <div className="flex justify-between text-gray-400">
                    <span>
                      ₹{event.ticketPrice} × {ticketQuantity}
                    </span>
                    <span>₹{totalAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Platform & Booking Fee</span>
                    <span className="text-emerald-400 font-medium">₹0 (Free)</span>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex justify-between font-bold text-white text-sm">
                    <span>Total Amount</span>
                    <span className="text-indigo-300">₹{totalAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Submit Booking Button */}
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full py-3.5 px-4 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl shadow-xl shadow-indigo-600/30 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {bookingLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Confirming Reservation...</span>
                    </>
                  ) : (
                    <>
                      <Ticket className="w-4 h-4" />
                      <span>{isAuthenticated ? 'Confirm & Book Tickets' : 'Sign In to Book Tickets'}</span>
                    </>
                  )}
                </button>

                <p className="text-[10px] text-gray-400 text-center">
                  Instant digital pass generation with verification QR code.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Embedded Grounded AI Assistant */}
      <AiAssistantModal event={event} />
    </div>
  );
};

export default EventPage;
