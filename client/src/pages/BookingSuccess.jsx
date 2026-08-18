import React, { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { bookingService } from '../services/api';
import TicketCard from '../components/TicketCard';
import {
  CheckCircle2,
  Ticket,
  ArrowRight,
  Printer,
  Calendar,
  Sparkles,
  Loader2,
  AlertCircle,
} from 'lucide-react';

const BookingSuccess = () => {
  const { bookingId } = useParams();
  const location = useLocation();

  const [booking, setBooking] = useState(location.state?.booking || null);
  const [loading, setLoading] = useState(!booking);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBooking = async () => {
      if (booking) return;

      setLoading(true);
      setError(null);
      try {
        const response = await bookingService.getBookingById(bookingId);
        if (response.data?.success) {
          setBooking(response.data.booking);
        } else {
          setError('Booking confirmation not found');
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Error loading ticket details. Please check My Bookings.'
        );
      } finally {
        setLoading(false);
      }
    };

    if (bookingId) {
      fetchBooking();
    }
  }, [bookingId, booking]);

  if (loading) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <p className="text-xs text-gray-400">Loading your confirmed pass...</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center px-4">
        <div className="max-w-md w-full glass-panel p-8 rounded-2xl border border-red-500/20 text-center">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-white mb-2">Booking Not Found</h2>
          <p className="text-xs text-gray-400 mb-6">{error}</p>
          <Link
            to="/my-bookings"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 rounded-xl"
          >
            Go to My Bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      {/* Celebration Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 mb-4 shadow-xl shadow-emerald-500/20 animate-bounce">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          Booking Confirmed!
        </h1>
        <p className="text-xs text-gray-300 mt-2 max-w-md mx-auto">
          Your reservation has been secured. Your digital pass is ready below and can be presented at the venue entrance.
        </p>

        {/* Action pills */}
        <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
          <Link
            to="/my-bookings"
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-gray-300 hover:text-white glass-card rounded-xl transition-colors"
          >
            <Ticket className="w-3.5 h-3.5 text-indigo-400" />
            <span>View All My Bookings</span>
          </Link>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-md shadow-indigo-600/20 transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save Pass</span>
          </button>
        </div>
      </div>

      {/* Ticket Pass View */}
      <div className="max-w-2xl mx-auto">
        <TicketCard booking={booking} />
      </div>
    </div>
  );
};

export default BookingSuccess;
