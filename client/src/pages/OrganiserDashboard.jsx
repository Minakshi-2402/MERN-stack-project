import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { eventService } from '../services/api';
import EventCard from '../components/EventCard';
import SalesChart from '../components/SalesChart';
import {
  PlusCircle,
  LayoutDashboard,
  Calendar,
  Ticket,
  IndianRupee,
  Users,
  TrendingUp,
  Loader2,
  X,
  Copy,
  Check,
  Download,
  AlertCircle,
  Clock,
  Shield,
  Sparkles,
} from 'lucide-react';

const OrganiserDashboard = () => {
  const location = useLocation();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sales Analytics Modal State
  const [selectedEventForSales, setSelectedEventForSales] = useState(null);
  const [salesLoading, setSalesLoading] = useState(false);
  const [salesAnalytics, setSalesAnalytics] = useState(null);
  const [salesError, setSalesError] = useState(null);

  // Notification for newly created event
  const [newlyCreatedBanner, setNewlyCreatedBanner] = useState(
    location.state?.newlyCreatedCode || null
  );

  const fetchMyEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await eventService.getMyEvents();
      if (response.data?.success) {
        setEvents(response.data.events || []);
      } else {
        setError('Failed to fetch your events');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Server error fetching your events. Please refresh.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const handleOpenSales = async (event) => {
    setSelectedEventForSales(event);
    setSalesLoading(true);
    setSalesError(null);
    try {
      const response = await eventService.getEventSales(event._id);
      if (response.data?.success) {
        setSalesAnalytics(response.data.analytics);
      } else {
        setSalesError('Failed to fetch sales analytics');
      }
    } catch (err) {
      setSalesError(
        err.response?.data?.message || 'Error loading sales details'
      );
    } finally {
      setSalesLoading(false);
    }
  };

  const handleCancelEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to cancel this event?')) return;

    try {
      const res = await eventService.cancelEvent(eventId);
      if (res.data?.success) {
        fetchMyEvents();
        if (selectedEventForSales?._id === eventId) {
          setSelectedEventForSales(null);
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel event');
    }
  };

  // Aggregated Overall Metrics
  const totalEventsCount = events.length;
  const totalTicketsSold = events.reduce(
    (sum, e) => sum + (e.ticketsSold || 0),
    0
  );
  const totalCapacity = events.reduce((sum, e) => sum + (e.totalSeats || 0), 0);
  const totalRevenue = events.reduce(
    (sum, e) => sum + (e.totalRevenue || 0),
    0
  );
  const averageOccupancy =
    totalCapacity > 0
      ? Math.round((totalTicketsSold / totalCapacity) * 100)
      : 0;

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Top Banner if newly created */}
      {newlyCreatedBanner && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-950/70 border border-emerald-500/30 text-emerald-200 flex items-center justify-between gap-4 animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">
                Private Event Created Successfully!
              </p>
              <p className="text-[11px] text-emerald-300">
                Your private access code is:{' '}
                <span className="font-mono font-bold text-white">
                  {newlyCreatedBanner}
                </span>
                . Share this link directly with your guests.
              </p>
            </div>
          </div>
          <button
            onClick={() => setNewlyCreatedBanner(null)}
            className="text-gray-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Organiser Hub
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">
            Organiser Dashboard
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Monitor real-time ticket sales, seat occupancy, and private invite links.
          </p>
        </div>

        <Link
          to="/create-event"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl shadow-lg shadow-indigo-600/25 transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create New Event</span>
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Metric 1 */}
        <div className="glass-card p-4 sm:p-5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-medium">Total Events</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">{totalEventsCount}</p>
          <p className="text-[11px] text-gray-500 mt-1">Active private listings</p>
        </div>

        {/* Metric 2 */}
        <div className="glass-card p-4 sm:p-5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-medium">Tickets Sold</span>
            <div className="w-8 h-8 rounded-lg bg-purple-600/20 text-purple-400 flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">
            {totalTicketsSold}{' '}
            <span className="text-xs font-normal text-gray-500">
              / {totalCapacity}
            </span>
          </p>
          <p className="text-[11px] text-purple-400 mt-1">
            Across all your private events
          </p>
        </div>

        {/* Metric 3 */}
        <div className="glass-card p-4 sm:p-5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-medium">Total Revenue</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-400">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-emerald-500/80 mt-1">
            Confirmed bookings
          </p>
        </div>

        {/* Metric 4 */}
        <div className="glass-card p-4 sm:p-5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-medium">Avg. Occupancy</span>
            <div className="w-8 h-8 rounded-lg bg-pink-600/20 text-pink-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-white">{averageOccupancy}%</p>
          <p className="text-[11px] text-gray-500 mt-1">Seat fill efficiency</p>
        </div>
      </div>

      {/* Events List */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Ticket className="w-4 h-4 text-indigo-400" />
            My Private Events ({events.length})
          </h3>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            <p className="text-xs text-gray-400">Loading your private events...</p>
          </div>
        ) : error ? (
          <div className="p-6 rounded-2xl bg-red-950/40 border border-red-500/30 text-red-300 text-xs text-center">
            {error}
          </div>
        ) : events.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center border border-white/5">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-white mb-1">
              No Private Events Yet
            </h4>
            <p className="text-xs text-gray-400 max-w-sm mx-auto mb-6">
              Create your first private event to generate an isolated invitation link and track seat sales.
            </p>
            <Link
              to="/create-event"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all shadow-lg shadow-indigo-600/30"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Event Now</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard
                key={event._id}
                event={event}
                onOpenSales={handleOpenSales}
                onCancelEvent={handleCancelEvent}
              />
            ))}
          </div>
        )}
      </div>

      {/* Sales & Analytics Modal */}
      {selectedEventForSales && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-4xl glass-panel rounded-2xl border border-indigo-500/30 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-5 bg-gradient-to-r from-indigo-900/90 to-purple-900/90 border-b border-white/10 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-black/40 text-indigo-300">
                    {selectedEventForSales.eventCode}
                  </span>
                  <h3 className="text-base font-bold text-white truncate max-w-md">
                    {selectedEventForSales.title}
                  </h3>
                </div>
                <p className="text-xs text-indigo-200 mt-0.5">
                  Detailed Sales Breakdown & Attendee Roster
                </p>
              </div>

              <button
                onClick={() => {
                  setSelectedEventForSales(null);
                  setSalesAnalytics(null);
                }}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
              {salesLoading ? (
                <div className="py-16 flex flex-col items-center justify-center gap-3">
                  <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                  <p className="text-gray-400">Loading analytics & bookings...</p>
                </div>
              ) : salesError ? (
                <div className="p-4 rounded-xl bg-red-950/40 text-red-300 text-center">
                  {salesError}
                </div>
              ) : salesAnalytics ? (
                <>
                  {/* Quick Summary Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                      <p className="text-gray-400 text-[10px] uppercase font-semibold">
                        Tickets Sold
                      </p>
                      <p className="text-lg font-bold text-white mt-0.5">
                        {salesAnalytics.ticketsSold} / {salesAnalytics.totalSeats}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                      <p className="text-gray-400 text-[10px] uppercase font-semibold">
                        Seats Remaining
                      </p>
                      <p className="text-lg font-bold text-emerald-400 mt-0.5">
                        {salesAnalytics.remainingSeats}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                      <p className="text-gray-400 text-[10px] uppercase font-semibold">
                        Occupancy Rate
                      </p>
                      <p className="text-lg font-bold text-purple-300 mt-0.5">
                        {salesAnalytics.occupancyRate}%
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
                      <p className="text-gray-400 text-[10px] uppercase font-semibold">
                        Total Revenue
                      </p>
                      <p className="text-lg font-bold text-emerald-400 mt-0.5">
                        ₹{salesAnalytics.totalRevenue?.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  {/* Sales Velocity Chart */}
                  <SalesChart
                    timelineData={salesAnalytics.salesTimeline}
                    totalSeats={salesAnalytics.totalSeats}
                    ticketsSold={salesAnalytics.ticketsSold}
                  />

                  {/* Attendee Roster Table */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-indigo-400" />
                        Attendee Roster ({salesAnalytics.attendees?.length || 0})
                      </h4>
                    </div>

                    {salesAnalytics.attendees?.length === 0 ? (
                      <div className="p-6 rounded-xl bg-white/5 text-center text-gray-400 text-xs">
                        No bookings confirmed yet for this private event.
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-xl border border-white/10">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-gray-900/90 text-gray-400 border-b border-white/10 uppercase text-[10px]">
                            <tr>
                              <th className="p-3">Attendee</th>
                              <th className="p-3">Email</th>
                              <th className="p-3">Pass Code</th>
                              <th className="p-3 text-center">Tickets</th>
                              <th className="p-3 text-right">Amount</th>
                              <th className="p-3 text-right">Date</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 bg-gray-950/40">
                            {salesAnalytics.attendees.map((att, i) => (
                              <tr key={i} className="hover:bg-white/5">
                                <td className="p-3 font-semibold text-white">
                                  {att.name}
                                </td>
                                <td className="p-3 text-gray-300 font-mono text-[11px]">
                                  {att.email}
                                </td>
                                <td className="p-3 font-mono font-bold text-indigo-300">
                                  {att.bookingCode}
                                </td>
                                <td className="p-3 text-center font-bold text-white">
                                  {att.tickets}
                                </td>
                                <td className="p-3 text-right font-bold text-emerald-400">
                                  ₹{att.amount?.toLocaleString('en-IN')}
                                </td>
                                <td className="p-3 text-right text-gray-400 text-[11px]">
                                  {new Date(att.bookingDate).toLocaleDateString(
                                    'en-US',
                                    {
                                      month: 'short',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    }
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganiserDashboard;
