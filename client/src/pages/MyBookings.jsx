import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingService } from '../services/api';
import TicketCard from '../components/TicketCard';
import {
  Ticket,
  Calendar,
  KeyRound,
  ArrowRight,
  Loader2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await bookingService.getMyBookings();
      if (response.data?.success) {
        setBookings(response.data.bookings || []);
      } else {
        setError('Failed to fetch your bookings');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Server error fetching your bookings. Please refresh.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    if (
      !window.confirm(
        'Are you sure you want to cancel this booking and release your reserved seats?'
      )
    )
      return;

    try {
      const res = await bookingService.cancelBooking(bookingId);
      if (res.data?.success) {
        fetchBookings();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel booking');
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Attendee Portal
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">My Event Passes</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Your verified private admissions, digital QR passes, and receipts.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-gray-300 hover:text-white glass-card rounded-xl transition-colors"
        >
          <KeyRound className="w-4 h-4 text-indigo-400" />
          <span>Enter Event Code</span>
        </Link>
      </div>

      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <p className="text-xs text-gray-400">Loading your private passes...</p>
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-red-950/40 border border-red-500/30 text-red-300 text-xs text-center">
          {error}
        </div>
      ) : bookings.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center border border-white/5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto mb-4">
            <Ticket className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white mb-1">No Bookings Yet</h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto mb-6">
            Private events are invitation-only. If you have an event code or invite link from an organiser, enter it to book your pass!
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all shadow-lg shadow-indigo-600/25"
          >
            <span>Open Private Event</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {bookings.map((booking) => (
            <TicketCard
              key={booking._id}
              booking={booking}
              onCancel={handleCancelBooking}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;
