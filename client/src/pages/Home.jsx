import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Ticket,
  Lock,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  KeyRound,
  CheckCircle2,
  Calendar,
  Users,
  Zap,
} from 'lucide-react';

const Home = () => {
  const { isAuthenticated, isOrganiser } = useAuth();
  const navigate = useNavigate();
  const [eventCode, setEventCode] = useState('');
  const [error, setError] = useState('');

  const handleOpenEvent = (e) => {
    e.preventDefault();
    if (!eventCode.trim()) {
      setError('Please enter a valid event code or link');
      return;
    }

    let code = eventCode.trim();
    if (code.includes('/event/')) {
      code = code.split('/event/')[1];
    }
    // Clean trailing slashes
    code = code.replace(/\/+$/, '');

    navigate(`/event/${code.toUpperCase()}`);
  };

  return (
    <div className="min-h-[calc(100vh-65px)] flex flex-col">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full flex-1 flex flex-col justify-center">
        {/* Background glow ambient circles */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-72 h-72 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center max-w-3xl mx-auto relative z-10">
          {/* Tag badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-6 shadow-sm">
            <Lock className="w-3.5 h-3.5 text-indigo-400" />
            <span>Invitation-Only Private Ticketing Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight">
            Host Private Events. <br />
            <span className="gradient-heading">Zero Public Listings.</span>
          </h1>

          <p className="text-base sm:text-lg text-gray-300 mb-8 leading-relaxed">
            Create high-converting private event pages with unguessable links, real-time seat tracking, AI assistance, and seamless digital passes. Only guests with your direct link can access and book.
          </p>

          {/* Private Link Opener Box */}
          <div className="max-w-xl mx-auto mb-10 p-2 sm:p-2.5 rounded-2xl glass-panel border border-indigo-500/30 shadow-2xl shadow-indigo-600/15">
            <form onSubmit={handleOpenEvent} className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <KeyRound className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Paste Private Event URL or Code (e.g. EVT-8X72K)"
                  value={eventCode}
                  onChange={(e) => {
                    setEventCode(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full pl-11 pr-4 py-3 text-sm rounded-xl glass-input text-white placeholder-gray-500 font-mono focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl shadow-lg shadow-indigo-600/25 transition-all flex-shrink-0"
              >
                <span>Access Event</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            {error && <p className="text-xs text-red-400 mt-2 px-2 text-left">{error}</p>}
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold">
            {isAuthenticated ? (
              isOrganiser ? (
                <Link
                  to="/create-event"
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Create Your Private Event</span>
                </Link>
              ) : (
                <Link
                  to="/my-bookings"
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
                >
                  <Ticket className="w-4 h-4" />
                  <span>View My Bookings</span>
                </Link>
              )
            ) : (
              <>
                <Link
                  to="/register"
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="px-6 py-3 glass-card hover:bg-white/10 text-gray-200 rounded-xl transition-all"
                >
                  <span>Log In to Account</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="py-12 border-t border-white/5 bg-gray-950/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="glass-card p-6 rounded-2xl border border-white/5 hover:border-indigo-500/30 transition-all">
              <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center mb-4 text-indigo-400">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Unguessable Private Links</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                No public directory or indexing. Your event is strictly isolated and accessible only to guests with your unique private link.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-card p-6 rounded-2xl border border-white/5 hover:border-purple-500/30 transition-all">
              <div className="w-12 h-12 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center mb-4 text-purple-400">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Atomic Seat Allocation</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Real-time capacity tracking prevents overbooking. Every confirmed booking dynamically deducts seats and issues an instant pass.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-card p-6 rounded-2xl border border-white/5 hover:border-emerald-500/30 transition-all">
              <div className="w-12 h-12 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center mb-4 text-emerald-400">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Grounded AI Intelligence</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Generate high-converting event descriptions and FAQs in seconds, with an in-page AI assistant grounded strictly in your event parameters.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
