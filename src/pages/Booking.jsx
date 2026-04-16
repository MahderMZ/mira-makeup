import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { Calendar, Lock, CheckCircle2, AlertCircle, ClipboardList, Loader2 } from 'lucide-react';

const inputCls =
  'w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent dark:text-white transition text-sm placeholder-gray-400';

// Wraps a promise with a hard timeout so it never hangs forever
function withTimeout(promise, ms = 10000) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Request timed out. Please try again.')), ms)
    ),
  ]);
}

const Booking = () => {
  const { user, authLoading } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    service: 'Bridal Makeup',
    date: '',
    time: '',
    notes: '',
  });
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({ ...prev, name: user.displayName || prev.name }));
    }
  }, [user]);

  const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    setStatus('submitting');
    setErrMsg('');

    const bookingData = {
      name:         formData.name.trim(),
      phone:        formData.phone.trim(),
      service:      formData.service,
      date:         formData.date,
      time:         formData.time,
      notes:        formData.notes.trim(),
      email:        user.email,
      userId:       user.uid,
      status:       'Pending',
      adminMessage: '',
      createdAt:    new Date().toISOString(),
    };

    try {
      await withTimeout(
        addDoc(collection(db, 'bookings'), bookingData),
        10000
      );
      setStatus('success');
      setFormData({
        name: user.displayName || '',
        phone: '', service: 'Bridal Makeup', date: '', time: '', notes: '',
      });
    } catch (err) {
      console.error('Booking error:', err.code, err.message);
      let msg = 'Something went wrong. Please try again.';
      if (err.message?.includes('timed out')) {
        msg = 'Request timed out. Check your connection and try again.';
      } else if (err.code === 'permission-denied' || err.message?.includes('permission')) {
        msg = 'Permission error. Please sign out, sign back in, and try again.';
      } else if (err.code === 'unavailable') {
        msg = 'Service temporarily unavailable. Please try again in a moment.';
      }
      setErrMsg(msg);
      setStatus('error');
    }
  };

  // ── Auth loading ──
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <Loader2 size={36} className="text-primary-500 animate-spin" />
      </div>
    );
  }

  // ── Not logged in ──
  if (!user) {
    return (
      <>
        <Helmet><title>Book Appointment | Mira Makeup Studio</title></Helmet>
        <div className="min-h-screen pt-24 pb-16 bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md w-full bg-white dark:bg-gray-900 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800 p-10 text-center"
          >
            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mx-auto mb-5 text-primary-600 dark:text-primary-400">
              <Lock size={28} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Sign in to Book</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-8 text-sm leading-relaxed">
              You need an account to book an appointment and track your booking status.
            </p>
            <div className="flex flex-col gap-3">
              <Link
                to="/login"
                state={{ from: '/booking' }}
                className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-primary-500/20 text-center"
              >
                Sign In
              </Link>
              <Link
                to="/login"
                state={{ from: '/booking', tab: 'register' }}
                className="w-full py-3 border-2 border-primary-600 text-primary-600 dark:border-primary-500 dark:text-primary-400 rounded-xl font-bold hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors text-center"
              >
                Create Account
              </Link>
            </div>
          </motion.div>
        </div>
      </>
    );
  }

  // ── Booking form ──
  return (
    <>
      <Helmet>
        <title>Book Appointment | Mira Makeup Studio</title>
        <meta name="description" content="Book your makeup appointment with Mira Makeup Studio." />
      </Helmet>

      <div className="pt-24 pb-20 bg-gray-50 dark:bg-gray-950 min-h-screen">
        <div className="container mx-auto px-6 md:px-12">
          <div className="max-w-3xl mx-auto">

            <div className="bg-gradient-to-r from-primary-600 to-primary-700 p-8 rounded-t-3xl text-white text-center">
              <h1 className="text-3xl font-display font-bold mb-1">Book Your Appointment</h1>
              <p className="text-primary-100 text-sm">
                Booking as <span className="font-semibold">{user.email}</span>
              </p>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-b-3xl shadow-2xl shadow-primary-500/10 border border-t-0 border-gray-100 dark:border-gray-800">
              <div className="px-8 pt-5">
                <Link
                  to="/my-bookings"
                  className="inline-flex items-center gap-2 text-sm text-primary-600 dark:text-primary-400 font-medium hover:underline"
                >
                  <ClipboardList size={15} /> View my bookings &amp; status
                </Link>
              </div>

              <div className="p-8 md:p-10">
                {status === 'success' ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-10">
                    <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-5">
                      <CheckCircle2 size={40} className="text-green-500" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Booking Request Sent!</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-sm mx-auto">
                      We've received your request. Track the status in your bookings dashboard.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                      <Link
                        to="/my-bookings"
                        className="px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-full font-medium transition-all shadow-lg shadow-primary-500/20 text-center"
                      >
                        View My Bookings
                      </Link>
                      <button
                        onClick={() => setStatus('idle')}
                        className="px-8 py-3 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-full font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      >
                        Book Another
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
                        <input required type="text" name="name" value={formData.name} onChange={handleChange} className={inputCls} placeholder="Jane Doe" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email Address</label>
                        <input type="email" value={user.email} readOnly className={`${inputCls} opacity-60 cursor-not-allowed`} />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Phone Number</label>
                        <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} className={inputCls} placeholder="+1 (555) 000-0000" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Service</label>
                        <select name="service" value={formData.service} onChange={handleChange} className={inputCls}>
                          <option>Bridal Makeup</option>
                          <option>Party &amp; Event Glam</option>
                          <option>Editorial &amp; Photoshoot</option>
                          <option>Makeup Lesson</option>
                          <option>Skincare Consultation</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Preferred Date</label>
                        <input required type="date" name="date" value={formData.date} onChange={handleChange} className={inputCls} min={new Date().toISOString().split('T')[0]} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Preferred Time</label>
                        <input required type="time" name="time" value={formData.time} onChange={handleChange} className={inputCls} />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Additional Notes</label>
                      <textarea name="notes" value={formData.notes} onChange={handleChange} rows={4} className={inputCls} placeholder="Any allergies, specific requests, inspiration photos, etc." />
                    </div>

                    {status === 'error' && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-start gap-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm px-4 py-3 rounded-xl"
                      >
                        <AlertCircle size={16} className="shrink-0 mt-0.5" />
                        <span>{errMsg}</span>
                      </motion.div>
                    )}

                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="w-full py-4 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-full font-bold text-lg transition-all shadow-lg shadow-primary-500/30 flex items-center justify-center gap-2"
                    >
                      {status === 'submitting' ? (
                        <><Loader2 size={20} className="animate-spin" /> Submitting…</>
                      ) : (
                        <><Calendar size={20} /> Confirm Request</>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Booking;
