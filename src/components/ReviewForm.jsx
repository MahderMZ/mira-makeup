import React, { useState } from 'react';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { Star, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Great',
  5: 'Excellent',
};

const ReviewForm = () => {
  const [formData, setFormData] = useState({ name: '', rating: 0, content: '' });
  const [hoveredStar, setHoveredStar] = useState(0);
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error

  const activeStar = hoveredStar || formData.rating;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.rating === 0) return;
    setStatus('submitting');
    try {
      await addDoc(collection(db, 'reviews'), {
        name: formData.name.trim(),
        rating: formData.rating,
        content: formData.content.trim(),
        approved: true,
        createdAt: new Date().toISOString(),
      });
      setStatus('success');
      setFormData({ name: '', rating: 0, content: '' });
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        {status === 'success' ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-gradient-to-br from-primary-50 to-white dark:from-primary-900/20 dark:to-gray-900 p-10 rounded-3xl text-center border border-primary-100 dark:border-primary-800/40 shadow-sm"
          >
            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/40 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 size={32} className="text-primary-600 dark:text-primary-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Thank you for your feedback!</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">Your experience helps us grow and serve you better.</p>
            <button
              onClick={() => setStatus('idle')}
              className="px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-full font-semibold transition-all shadow-md shadow-primary-500/20"
            >
              Leave Another Review
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white dark:bg-gray-800/80 backdrop-blur-sm border border-gray-100 dark:border-gray-700/60 p-8 md:p-10 rounded-3xl shadow-sm"
          >
            {/* Header */}
            <div className="text-center mb-8">
              <span className="inline-block px-4 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-xs font-semibold tracking-widest uppercase rounded-full mb-3">
                Rate Your Experience
              </span>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">How did we do?</h3>
              <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Your honest feedback means the world to us.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Star Rating */}
              <div className="flex flex-col items-center gap-3">
                <div className="flex gap-2" role="group" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                      onClick={() => setFormData({ ...formData, rating: star })}
                      onMouseEnter={() => setHoveredStar(star)}
                      onMouseLeave={() => setHoveredStar(0)}
                      className="focus:outline-none transition-transform hover:scale-110 active:scale-95"
                    >
                      <Star
                        size={36}
                        className={`transition-colors duration-150 ${
                          star <= activeStar
                            ? 'text-amber-400'
                            : 'text-gray-200 dark:text-gray-700'
                        }`}
                        fill={star <= activeStar ? 'currentColor' : 'none'}
                        strokeWidth={1.5}
                      />
                    </button>
                  ))}
                </div>
                <AnimatePresence mode="wait">
                  {activeStar > 0 && (
                    <motion.span
                      key={activeStar}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-sm font-semibold text-amber-500"
                    >
                      {RATING_LABELS[activeStar]}
                    </motion.span>
                  )}
                </AnimatePresence>
                {formData.rating === 0 && status === 'submitting' && (
                  <p className="text-xs text-red-500">Please select a rating.</p>
                )}
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Your Name
                </label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition"
                  placeholder="e.g. Sarah M."
                />
              </div>

              {/* Feedback */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Your Feedback
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition resize-none"
                  placeholder="Tell us about your experience..."
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={status === 'submitting' || formData.rating === 0}
                className="w-full py-3.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold text-base transition-all shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/30 hover:-translate-y-0.5 active:translate-y-0"
              >
                {status === 'submitting' ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Submitting...
                  </span>
                ) : (
                  'Submit Feedback'
                )}
              </button>

              {status === 'error' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 text-red-500 text-sm justify-center"
                >
                  <AlertCircle size={16} />
                  Something went wrong. Please try again.
                </motion.div>
              )}
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ReviewForm;
