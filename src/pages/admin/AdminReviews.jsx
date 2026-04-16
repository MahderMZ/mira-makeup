import React, { useState, useEffect, useCallback } from 'react';
import { collection, getDocs, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { Star, Trash2, Loader2, RefreshCw } from 'lucide-react';

const AdminReviews = () => {
  const [reviews, setReviews]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchReviews = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const snap = await getDocs(collection(db, 'reviews'));
      const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      // Sort newest first — handle both Firestore Timestamp and ISO string
      docs.sort((a, b) => {
        const ta = a.createdAt?.toDate?.() ?? new Date(a.createdAt ?? 0);
        const tb = b.createdAt?.toDate?.() ?? new Date(b.createdAt ?? 0);
        return tb - ta;
      });
      setReviews(docs);
    } catch (err) {
      console.error('Failed to load reviews:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review permanently?')) return;
    setReviews((prev) => prev.filter((r) => r.id !== id)); // optimistic
    try {
      await deleteDoc(doc(db, 'reviews', id));
    } catch (err) {
      console.error('Delete failed:', err.message);
      fetchReviews(); // revert
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32 gap-3">
        <Loader2 size={28} className="text-primary-500 animate-spin" />
        <span className="text-sm text-gray-400">Loading reviews…</span>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 md:p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Manage Reviews
          <span className="ml-2 text-sm font-normal text-gray-400">({reviews.length})</span>
        </h2>
        <button
          onClick={() => fetchReviews(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-400 hover:border-primary-400 hover:text-primary-600 transition disabled:opacity-50"
        >
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {reviews.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 py-8 text-center">No reviews yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 p-6 rounded-2xl relative"
            >
              <button
                onClick={() => handleDelete(rev.id)}
                className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition"
                title="Delete Review"
              >
                <Trash2 size={18} />
              </button>

              <h4 className="font-bold text-gray-900 dark:text-white text-base pr-8">{rev.name}</h4>
              <div className="flex gap-0.5 my-2">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={15}
                    fill={i < rev.rating ? 'currentColor' : 'none'}
                    className={i < rev.rating ? 'text-amber-400' : 'text-gray-300 dark:text-gray-600'}
                  />
                ))}
              </div>
              <p className="text-gray-700 dark:text-gray-300 italic text-sm leading-relaxed">"{rev.content}"</p>
              <div className="text-xs text-gray-400 mt-3">
                {rev.createdAt?.toDate
                  ? new Date(rev.createdAt.toDate()).toLocaleDateString()
                  : rev.createdAt
                  ? new Date(rev.createdAt).toLocaleDateString()
                  : 'Just now'}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminReviews;
