import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Ticket,
  PlusCircle,
  LayoutDashboard,
  BookmarkCheck,
  LogOut,
  User,
  KeyRound,
  Sparkles,
  Shield,
} from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, isOrganiser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [quickCode, setQuickCode] = useState('');
  const [showCodeInput, setShowCodeInput] = useState(false);

  const handleQuickCodeSubmit = (e) => {
    e.preventDefault();
    if (quickCode.trim()) {
      let code = quickCode.trim();
      // If user pasted a full URL or path, extract the code
      if (code.includes('/event/')) {
        code = code.split('/event/')[1];
      }
      setShowCodeInput(false);
      setQuickCode('');
      navigate(`/event/${code.toUpperCase()}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-40 w-full glass-panel border-b border-white/10 px-4 lg:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform">
            <Ticket className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight text-white">
                Priva<span className="text-indigo-400">Pass</span>
              </span>
              <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Private
              </span>
            </div>
            <p className="text-[11px] text-gray-400 hidden sm:block">Private Event Ticketing</p>
          </div>
        </Link>

        {/* Center Quick Link Opener */}
        <div className="hidden md:flex items-center">
          <form onSubmit={handleQuickCodeSubmit} className="relative flex items-center">
            <div className="relative">
              <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Enter Private Event Code (e.g. EVT-8X72K)"
                value={quickCode}
                onChange={(e) => setQuickCode(e.target.value)}
                className="w-72 lg:w-80 pl-9 pr-20 py-1.5 text-xs rounded-lg glass-input text-gray-200 placeholder-gray-500 focus:w-84 transition-all"
              />
              <button
                type="submit"
                className="absolute right-1 top-1/2 -translate-y-1/2 px-2.5 py-1 text-[11px] font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-md transition-colors"
              >
                Open
              </button>
            </div>
          </form>
        </div>

        {/* Right Navigation & Auth Actions */}
        <div className="flex items-center gap-3">
          {/* Mobile Code Toggle */}
          <button
            onClick={() => setShowCodeInput(!showCodeInput)}
            className="md:hidden p-2 rounded-lg bg-gray-800/80 text-gray-300 hover:text-white"
            title="Enter Event Code"
          >
            <KeyRound className="w-4 h-4" />
          </button>

          {isAuthenticated ? (
            <>
              {isOrganiser ? (
                <div className="flex items-center gap-2">
                  <Link
                    to="/create-event"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-lg shadow-md shadow-indigo-600/20 transition-all"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Create Event</span>
                  </Link>
                  <Link
                    to="/dashboard"
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      location.pathname === '/dashboard'
                        ? 'bg-white/10 text-white'
                        : 'text-gray-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="hidden sm:inline">Dashboard</span>
                  </Link>
                </div>
              ) : (
                <Link
                  to="/my-bookings"
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                    location.pathname === '/my-bookings'
                      ? 'bg-white/10 text-white'
                      : 'text-gray-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <BookmarkCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>My Bookings</span>
                </Link>
              )}

              {/* User badge & logout */}
              <div className="flex items-center gap-2 pl-2 border-l border-white/10">
                <div className="hidden lg:block text-right">
                  <p className="text-xs font-medium text-white truncate max-w-[120px]">
                    {user?.name}
                  </p>
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.2 rounded inline-block ${
                      isOrganiser
                        ? 'text-purple-300 bg-purple-900/40 border border-purple-500/30'
                        : 'text-emerald-300 bg-emerald-900/40 border border-emerald-500/30'
                    }`}
                  >
                    {isOrganiser ? 'Organiser' : 'Attendee'}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-1.5 text-xs font-medium text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-md shadow-indigo-600/20 transition-all"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Code Search Drawer */}
      {showCodeInput && (
        <div className="md:hidden mt-3 pt-3 border-t border-white/10">
          <form onSubmit={handleQuickCodeSubmit} className="flex gap-2">
            <input
              type="text"
              placeholder="Paste Event Link or Code (EVT-...)"
              value={quickCode}
              onChange={(e) => setQuickCode(e.target.value)}
              className="flex-1 px-3 py-2 text-xs rounded-lg glass-input text-gray-200"
              autoFocus
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-lg"
            >
              Open Event
            </button>
          </form>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
