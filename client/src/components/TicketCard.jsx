import React, { useRef } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Ticket,
  QrCode,
  Printer,
  ShieldCheck,
  User,
  Mail,
  Sparkles,
} from 'lucide-react';

const TicketCard = ({ booking, onCancel }) => {
  const ticketRef = useRef(null);
  const event = booking.event || {};
  const isConfirmed = booking.status === 'confirmed';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="ticket-container shadow-2xl transition-all hover:scale-[1.01] duration-300">
      <div className="ticket-perforation" />

      {/* Main Ticket Upper Section */}
      <div className="p-6 sm:p-7 relative z-0">
        {/* Glow Header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              Official Private Admission Pass
            </span>
          </div>

          <div
            className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
              isConfirmed
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-red-500/20 text-red-300 border border-red-500/30'
            }`}
          >
            {booking.status}
          </div>
        </div>

        {/* Event Title */}
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3 tracking-tight">
          {event.title || 'Event Title'}
        </h2>

        {/* Key Event Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5 text-xs text-gray-300">
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/5">
            <Calendar className="w-4 h-4 text-indigo-400 flex-shrink-0" />
            <div>
              <p className="text-[10px] text-gray-400 uppercase font-medium">Date</p>
              <p className="font-semibold text-white">{event.date || 'TBA'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/5">
            <Clock className="w-4 h-4 text-purple-400 flex-shrink-0" />
            <div>
              <p className="text-[10px] text-gray-400 uppercase font-medium">Time</p>
              <p className="font-semibold text-white">{event.time || 'TBA'}</p>
            </div>
          </div>

          <div className="sm:col-span-2 flex items-start gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/5">
            <MapPin className="w-4 h-4 text-pink-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-[10px] text-gray-400 uppercase font-medium">Venue & Location</p>
              <p className="font-semibold text-white">{event.venue}</p>
              <p className="text-gray-400 text-[11px]">{event.address}</p>
            </div>
          </div>
        </div>

        {/* Attendee Info Row */}
        <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div>
            <span className="text-[10px] text-gray-400 uppercase block">Attendee</span>
            <span className="font-semibold text-white flex items-center gap-1.5 mt-0.5">
              <User className="w-3.5 h-3.5 text-indigo-400" />
              {booking.attendeeName}
            </span>
          </div>

          <div>
            <span className="text-[10px] text-gray-400 uppercase block">Email</span>
            <span className="font-medium text-gray-300 flex items-center gap-1.5 mt-0.5">
              <Mail className="w-3.5 h-3.5 text-purple-400" />
              {booking.attendeeEmail}
            </span>
          </div>

          <div>
            <span className="text-[10px] text-gray-400 uppercase block">Quantity</span>
            <span className="font-bold text-indigo-300 text-sm mt-0.5 block">
              {booking.numberOfTickets} {booking.numberOfTickets === 1 ? 'Ticket' : 'Tickets'}
            </span>
          </div>

          <div>
            <span className="text-[10px] text-gray-400 uppercase block">Total Paid</span>
            <span className="font-bold text-emerald-400 text-sm mt-0.5 block">
              ₹{booking.totalAmount?.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      {/* Ticket Stub Lower Section */}
      <div className="pt-8 pb-6 px-6 sm:px-7 bg-black/40 flex flex-col sm:flex-row items-center justify-between gap-4 relative z-0">
        {/* Booking Code & Barcode */}
        <div className="flex items-center gap-4 w-full sm:w-auto">
          {/* Simulated QR Box */}
          <div className="w-16 h-16 rounded-xl bg-white p-1.5 flex items-center justify-center flex-shrink-0 shadow-md">
            <QrCode className="w-full h-full text-gray-900" />
          </div>

          <div>
            <p className="text-[10px] text-gray-400 uppercase font-semibold">Pass Verification Code</p>
            <p className="font-mono text-base sm:text-lg font-bold text-indigo-300 tracking-wider">
              {booking.bookingCode}
            </p>
            <p className="text-[10px] text-gray-500 font-mono">
              EVT ID: {event.eventCode || 'PRIVATE'}
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end print:hidden">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all shadow-md shadow-indigo-600/20"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Pass</span>
          </button>

          {isConfirmed && onCancel && (
            <button
              onClick={() => onCancel(booking._id)}
              className="px-3 py-2 text-xs font-medium text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
            >
              Cancel Booking
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TicketCard;
