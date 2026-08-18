import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Ticket,
  Copy,
  Check,
  ExternalLink,
  Edit3,
  BarChart2,
  AlertTriangle,
  Users,
  IndianRupee,
} from 'lucide-react';

const EventCard = ({ event, onOpenSales, onCancelEvent }) => {
  const [copied, setCopied] = useState(false);

  const eventUrl = `${window.location.origin}/event/${event.eventCode}`;
  const ticketsSold = event.ticketsSold ?? (event.totalSeats - event.availableSeats);
  const totalSeats = event.totalSeats || 1;
  const occupancyPercent = Math.min(100, Math.round((ticketsSold / totalSeats) * 100));
  const revenue = event.totalRevenue ?? (ticketsSold * event.ticketPrice);
  const isCancelled = event.status === 'cancelled';

  const handleCopyLink = (e) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(eventUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`glass-card rounded-2xl p-5 sm:p-6 relative overflow-hidden transition-all duration-300 ${
        isCancelled ? 'opacity-70 border-red-500/20' : 'hover:border-indigo-500/40'
      }`}
    >
      {/* Top badges & Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            {event.category || 'Event'}
          </span>
          <span className="font-mono text-xs font-medium px-2 py-0.5 rounded bg-gray-800 text-gray-300 border border-gray-700 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            {event.eventCode}
          </span>
        </div>

        {isCancelled ? (
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> Cancelled
          </span>
        ) : (
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Active
          </span>
        )}
      </div>

      {/* Title */}
      <h3 className="text-xl font-bold text-white mb-2 line-clamp-1 group-hover:text-indigo-300 transition-colors">
        {event.title}
      </h3>

      {/* Date, Time & Venue */}
      <div className="space-y-1.5 mb-4 text-xs text-gray-400">
        <div className="flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
          <span>{event.date}</span>
          <span className="text-gray-600">•</span>
          <Clock className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
          <span>{event.time}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-pink-400 flex-shrink-0" />
          <span className="truncate">{event.venue}, {event.address}</span>
        </div>
      </div>

      {/* Private Link Copy Section */}
      <div className="mb-5 p-2.5 rounded-xl bg-gray-900/80 border border-white/5 flex items-center justify-between gap-2">
        <div className="truncate text-xs font-mono text-gray-400">
          <span className="text-gray-500 select-none">Private Link: </span>
          <span className="text-indigo-300">{eventUrl}</span>
        </div>
        <button
          onClick={handleCopyLink}
          className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg transition-all flex-shrink-0 ${
            copied
              ? 'bg-emerald-600 text-white'
              : 'bg-indigo-600/30 hover:bg-indigo-600 text-indigo-200 hover:text-white'
          }`}
          title="Copy private invite link"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Link</span>
            </>
          )}
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-white/5 mb-4 text-center">
        <div>
          <p className="text-[11px] text-gray-400">Tickets Sold</p>
          <p className="text-sm font-bold text-white mt-0.5">
            {ticketsSold} <span className="text-xs text-gray-500 font-normal">/ {totalSeats}</span>
          </p>
        </div>
        <div>
          <p className="text-[11px] text-gray-400">Remaining</p>
          <p className="text-sm font-bold text-emerald-400 mt-0.5">
            {event.availableSeats}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-gray-400">Revenue</p>
          <p className="text-sm font-bold text-indigo-300 mt-0.5">
            ₹{revenue.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Seat Occupancy Progress */}
      <div className="mb-5">
        <div className="flex justify-between text-[11px] text-gray-400 mb-1">
          <span>Capacity Filled</span>
          <span className="font-semibold text-white">{occupancyPercent}%</span>
        </div>
        <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              occupancyPercent >= 90
                ? 'bg-gradient-to-r from-amber-500 to-red-500'
                : 'bg-gradient-to-r from-indigo-500 to-purple-500'
            }`}
            style={{ width: `${occupancyPercent}%` }}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 pt-2 border-t border-white/5">
        <Link
          to={`/event/${event.eventCode}`}
          target="_blank"
          className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-white bg-indigo-600/80 hover:bg-indigo-600 rounded-xl transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>View Page</span>
        </Link>

        <button
          onClick={() => onOpenSales(event)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-indigo-300 bg-indigo-950/50 hover:bg-indigo-900/60 border border-indigo-500/20 rounded-xl transition-colors"
        >
          <BarChart2 className="w-3.5 h-3.5 text-indigo-400" />
          <span>Sales & Analytics</span>
        </button>

        {!isCancelled && (
          <Link
            to={`/edit-event/${event._id}`}
            className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
            title="Edit Event"
          >
            <Edit3 className="w-4 h-4" />
          </Link>
        )}
      </div>
    </div>
  );
};

export default EventCard;
