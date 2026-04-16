import React, { useEffect, useState, useCallback } from 'react';
import { collection, getDocs, doc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import {
  Trash2, CheckCircle2, Clock, XCircle, MessageSquare,
  X, Send, ChevronDown, Loader2, RefreshCw,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ── Status config ─────────────────────────────────────────────────────────────

const STATUS_CONFIG = {
  Pending:   { cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',  Icon: Clock },
  Confirmed: { cls: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',  Icon: CheckCircle2 },
  Cancelled: { cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',          Icon: XCircle },
};

const StatusBadge = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${cfg.cls}`}>
      <cfg.Icon size={13} /> {status || 'Pending'}
    </span>
  );
};

// ── Message Modal ─────────────────────────────────────────────────────────────

const MessageModal = ({ booking, onClose, onSent }) => {
  const [msg, setMsg]       = useState(booking.adminMessage || '');
  const [saving, setSaving] = useState(false);
  const [done, setDone]     = useState(false);
  const [err, setErr]       = useState('');

  const handleSend = async () => {
    if (!msg.trim()) return;
    setSaving(true);
    setErr('');
    try {
      await updateDoc(doc(db, 'bookings', booking.id), { adminMessage: msg.trim() });
      setDone(true);
      onSent(booking.id, msg.trim());
      setTimeout(onClose, 1000);
    } catch (e) {
      console.error(e);
      setErr('Failed to send. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-lg border border-gray-100 dark:border-gray-800"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white">Send Message to Client</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              To: <span className="text-primary-500 font-medium">{booking.email}</span>
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition text-gray-500">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 text-xs text-gray-500 dark:text-gray-400 space-y-1">
            <p><span className="font-medium text-gray-700 dark:text-gray-300">Client:</span> {booking.name}</p>
            <p><span className="font-medium text-gray-700 dark:text-gray-300">Service:</span> {booking.service}</p>
            <p><span className="font-medium text-gray-700 dark:text-gray-300">Date:</span> {booking.date} at {booking.time}</p>
            <p><span className="font-medium text-gray-700 dark:text-gray-300">Status:</span> {booking.status || 'Pending'}</p>
          </div>

          <textarea
            rows={5}
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            placeholder="e.g. Your booking is confirmed for Saturday at 10 AM. Please arrive 10 minutes early."
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition text-sm resize-none"
          />

          {done && (
            <p className="text-green-600 dark:text-green-400 text-sm flex items-center gap-1.5">
              <CheckCircle2 size={15} /> Message delivered to client dashboard.
            </p>
          )}
          {err && <p className="text-red-500 text-sm">{err}</p>}
        </div>

        <div className="flex justify-end gap-3 px-6 pb-6">
          <button onClick={onClose} className="px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition">
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={saving || !msg.trim()}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white rounded-xl text-sm font-bold transition shadow-lg shadow-primary-500/20"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            {saving ? 'Sending…' : 'Send Message'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────

const AdminBookings = () => {
  const [bookings, setBookings]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [msgTarget, setMsgTarget] = useState(null);
  const [filter, setFilter]       = useState('All');

  // One-time fetch — fast, no index needed
  const fetchBookings = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const snap = await getDocs(collection(db, 'bookings'));
      const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      // Sort newest first by ISO createdAt string
      docs.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setBookings(docs);
    } catch (err) {
      console.error('Failed to load bookings:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const handleStatusChange = async (id, newStatus) => {
    // Optimistic update
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
    );
    try {
      await updateDoc(doc(db, 'bookings', id), { status: newStatus });
    } catch (err) {
      console.error(err);
      fetchBookings(); // revert on failure
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this booking permanently?')) return;
    setBookings((prev) => prev.filter((b) => b.id !== id)); // optimistic
    try {
      await deleteDoc(doc(db, 'bookings', id));
    } catch (err) {
      console.error(err);
      fetchBookings();
    }
  };

  // Called when admin sends a message — update local state instantly
  const handleMessageSent = (id, message) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, adminMessage: message } : b))
    );
  };

  const filtered = filter === 'All'
    ? bookings
    : bookings.filter((b) => (b.status || 'Pending') === filter);

  const counts = bookings.reduce((acc, b) => {
    const s = b.status || 'Pending';
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-3">
        <Loader2 size={32} className="text-primary-500 animate-spin" />
        <p className="text-sm text-gray-400">Loading bookings…</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Manage Bookings</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{bookings.length} total booking{bookings.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => fetchBookings(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-400 hover:border-primary-400 hover:text-primary-600 transition disabled:opacity-50"
        >
          <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['All', 'Pending', 'Confirmed', 'Cancelled'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20'
                : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-primary-300'
            }`}
          >
            {f}{' '}
            {f === 'All'
              ? `(${bookings.length})`
              : counts[f]
              ? `(${counts[f]})`
              : ''}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-900 shadow-sm border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
                <th className="px-5 py-3 font-semibold">Client</th>
                <th className="px-5 py-3 font-semibold">Service</th>
                <th className="px-5 py-3 font-semibold">Date &amp; Time</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Msg</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center text-gray-400 dark:text-gray-600">
                    No bookings found.
                  </td>
                </tr>
              ) : (
                filtered.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">{booking.name}</p>
                      <p className="text-xs text-primary-500 mt-0.5">{booking.email}</p>
                      <p className="text-xs text-gray-400">{booking.phone}</p>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-700 dark:text-gray-300 font-medium">{booking.service}</td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-700 dark:text-gray-300">{booking.date}</p>
                      <p className="text-xs text-gray-400">{booking.time}</p>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={booking.status} />
                    </td>
                    <td className="px-5 py-4">
                      {booking.adminMessage ? (
                        <span className="inline-flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 font-medium">
                          <MessageSquare size={13} /> Sent
                        </span>
                      ) : (
                        <span className="text-xs text-gray-300 dark:text-gray-700">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <div className="relative">
                          <select
                            value={booking.status || 'Pending'}
                            onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                            className="appearance-none text-xs border border-gray-200 dark:border-gray-700 rounded-lg pl-3 pr-7 py-1.5 bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-400 cursor-pointer"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                          <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        </div>
                        <button
                          onClick={() => setMsgTarget(booking)}
                          title="Send message to client"
                          className="p-2 rounded-lg text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                        >
                          <MessageSquare size={17} />
                        </button>
                        <button
                          onClick={() => handleDelete(booking.id)}
                          title="Delete booking"
                          className="p-2 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {msgTarget && (
          <MessageModal
            booking={msgTarget}
            onClose={() => setMsgTarget(null)}
            onSent={handleMessageSent}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminBookings;
