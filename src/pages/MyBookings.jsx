import React, { useEffect, useState, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Clock, CheckCircle2, XCircle, MessageSquare,
  Loader2, Lock, ChevronDown, ChevronUp, Sparkles, RefreshCw,
} from 'lucide-react';

const STATUS_CONFIG = {
  Pending:   { color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',  icon: Clock,        label: 'Pending' },
  Confirmed: { color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',  icon: CheckCircle2, label: 'Confirmed' },
  Cancelled: { color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',          icon: XCircle,      label: 'Cancelled' },
};

const StatusBadge = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${cfg.color}`}>
      <Icon size={13} /> {cfg.label}
    </span>
  );
};

const BookingCard = ({ booking }) => {
  const [msgOpen, setMsgOpen] = useState(false);
  const hasMessage = !!booking.adminMessage;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden"
    >
      <div className="flex items-start justify-between gap-4 p-6">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap mb-2">
            <h3 className="font-bold text-gray-900 dark:text-white text-lg">{booking.service}</h3>
            <StatusBadge status={booking.status} />
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1.5"><Calendar size={14} /> {booking.date}</span>
            <span className="flex items-center gap-1.5"><Clock size={14} /> {booking.time}</span>
          </div>
          {booking.notes && (
            <p className="mt-2 text-xs text-gray-400 italic truncate">Note: {booking.notes}</p>
          )}
        </div>
        <div className="text-xs text-gray-400 shrink-0 whitespace-nowrap">
          {booking.createdAt
            ? new Date(booking.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            : ''}
        </div>
      </div>

      {hasMessage && (
        <div className="border-t border-gray-100 dark:border-gray-800">
          <button
            onClick={() => setMsgOpen((v) => !v)}
            className="w-full flex items-center justify-between px-6 py-3 text-sm font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-colors"
          >
            <span className="flex items-center gap-2">
              <MessageSquare size={15} />
              Message from Studio
              <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
            </span>
            {msgOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
          <AnimatePresence>
            {msgOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="px-6 pb-5">
                  <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800/40 rounded-xl p-4">
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                      {booking.adminMessage}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
};

// ── Main ──────────────────────────────────────────────────────────────────────

const MyBookings = () => {
  const { user, authLoading } = useAuth();
  const [bookings, setBookings]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMyBookings = useCallback(async (isRefresh = false) => {
    if (!user) return;
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const q    = query(collection(db, 'bookings'), where('userId', '==', user.uid));
      const snap = await getDocs(q);
      const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      docs.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setBookings(docs);
    } catch (err) {
      console.error('MyBookings fetch error:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => { fetchMyBookings(); }, [fetchMyBookings]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <Loader2 size={36} className="text-primary-500 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen pt-24 pb-16 bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-900 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800 p-10 text-center">
          <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mx-auto mb-5 text-primary-600 dark:text-primary-400">
            <Lock size={28} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Sign in Required</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8 text-sm">Please sign in to view your bookings.</p>
          <Link to="/login" state={{ from: '/my-bookings' }} className="inline-block px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-primary-500/20">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet><title>My Bookings | Mira Makeup Studio</title></Helmet>

      <div className="pt-24 pb-20 min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="container mx-auto px-6 md:px-12 max-w-3xl">

          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white">My Bookings</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                {user.email}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => fetchMyBookings(true)}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-400 hover:border-primary-400 hover:text-primary-600 transition disabled:opacity-50"
              >
                <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
                {refreshing ? 'Refreshing…' : 'Refresh'}
              </button>
              <Link
                to="/booking"
                className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-full font-medium text-sm transition-all shadow-lg shadow-primary-500/20"
              >
                <Sparkles size={15} /> New Booking
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
              <Loader2 size={32} className="text-primary-500 animate-spin" />
              <p className="text-sm text-gray-400">Loading your bookings…</p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
              <Calendar size={48} className="text-gray-300 dark:text-gray-700 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No bookings yet</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">Book your first appointment and track it here.</p>
              <Link to="/booking" className="inline-block px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-full font-medium transition-all shadow-lg shadow-primary-500/20">
                Book Now
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => <BookingCard key={b.id} booking={b} />)}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default MyBookings;
