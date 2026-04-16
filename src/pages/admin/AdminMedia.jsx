import React, { useState, useEffect } from 'react';
import { collection, addDoc, onSnapshot, deleteDoc, doc, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Video, UploadCloud, Trash2, Play, Loader2,
  CheckCircle2, AlertCircle, X, Film,
} from 'lucide-react';

// ── Upload Modal ──────────────────────────────────────────────────────────────

const UploadModal = ({ onClose, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (!f.type.startsWith('video/')) {
      setError('Please select a video file (MP4, MOV, WebM, etc.)');
      return;
    }
    if (f.size > 200 * 1024 * 1024) {
      setError('File size must be under 200 MB.');
      return;
    }
    setError('');
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleUpload = async () => {
    if (!file || !title.trim()) return;
    setUploading(true);
    setError('');

    const storageRef = ref(storage, `media_videos/${Date.now()}_${file.name}`);
    const task = uploadBytesResumable(storageRef, file);

    task.on(
      'state_changed',
      (snap) => setProgress((snap.bytesTransferred / snap.totalBytes) * 100),
      (err) => {
        console.error(err);
        setError('Upload failed. Please try again.');
        setUploading(false);
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          await addDoc(collection(db, 'media_videos'), {
            title: title.trim(),
            description: description.trim(),
            url,
            storagePath: storageRef.fullPath,
            createdAt: serverTimestamp(),
          });
          onSuccess();
          onClose();
        } catch (err) {
          console.error(err);
          setError('Failed to save video. Please try again.');
          setUploading(false);
        }
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-lg border border-gray-100 dark:border-gray-800 overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Video size={18} className="text-primary-500" /> Upload Video
          </h3>
          <button onClick={onClose} disabled={uploading} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition text-gray-500 disabled:opacity-40">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* File picker */}
          {!file ? (
            <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl cursor-pointer hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-colors group">
              <UploadCloud size={32} className="text-gray-300 dark:text-gray-600 group-hover:text-primary-400 transition-colors mb-2" />
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 group-hover:text-primary-500">
                Click to select a video
              </p>
              <p className="text-xs text-gray-400 mt-1">MP4, MOV, WebM · Max 200 MB</p>
              <input type="file" accept="video/*" className="hidden" onChange={handleFile} />
            </label>
          ) : (
            <div className="relative rounded-xl overflow-hidden bg-black aspect-video">
              <video src={preview} controls className="w-full h-full object-contain" />
              <button
                onClick={() => { setFile(null); setPreview(null); }}
                disabled={uploading}
                className="absolute top-2 right-2 w-7 h-7 bg-black/60 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition disabled:opacity-40"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Title <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Bridal Glam Tutorial"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition text-sm"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe this video — techniques used, occasion, products, etc."
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition text-sm resize-none"
            />
          </div>

          {/* Progress */}
          {uploading && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Uploading…</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-500 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {error && (
            <p className="flex items-center gap-1.5 text-red-500 text-sm">
              <AlertCircle size={15} /> {error}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 pb-6">
          <button onClick={onClose} disabled={uploading} className="px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition disabled:opacity-40">
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={uploading || !file || !title.trim()}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white rounded-xl text-sm font-bold transition shadow-lg shadow-primary-500/20"
          >
            {uploading ? <Loader2 size={15} className="animate-spin" /> : <UploadCloud size={15} />}
            {uploading ? 'Uploading…' : 'Upload Video'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// ── Video Card ────────────────────────────────────────────────────────────────

const VideoCard = ({ video, onDelete }) => {
  const [playing, setPlaying] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm('Delete this video permanently?')) return;
    setDeleting(true);
    try {
      // Delete from Storage
      if (video.storagePath) {
        await deleteObject(ref(storage, video.storagePath)).catch(() => {});
      }
      // Delete from Firestore
      await deleteDoc(doc(db, 'media_videos', video.id));
      onDelete(video.id);
    } catch (err) {
      console.error(err);
      setDeleting(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm group"
    >
      {/* Video */}
      <div className="relative aspect-video bg-black">
        {playing ? (
          <video src={video.url} controls autoPlay className="w-full h-full object-contain" />
        ) : (
          <>
            <video src={video.url} className="w-full h-full object-cover opacity-80" preload="metadata" />
            <button
              onClick={() => setPlaying(true)}
              className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 transition-colors"
            >
              <div className="w-14 h-14 bg-white/90 rounded-full flex items-center justify-center shadow-xl">
                <Play size={22} className="text-primary-600 ml-1" fill="currentColor" />
              </div>
            </button>
          </>
        )}
      </div>

      {/* Info */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h4 className="font-bold text-gray-900 dark:text-white truncate">{video.title}</h4>
            {video.description && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 leading-relaxed line-clamp-2">
                {video.description}
              </p>
            )}
            <p className="text-xs text-gray-400 mt-2">
              {video.createdAt?.toDate
                ? new Date(video.createdAt.toDate()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                : 'Just now'}
            </p>
          </div>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="shrink-0 p-2 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-40"
            title="Delete video"
          >
            {deleting ? <Loader2 size={17} className="animate-spin" /> : <Trash2 size={17} />}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────

const AdminMedia = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'media_videos'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setVideos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleSuccess = () => {
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 3000);
  };

  const handleDelete = (id) => {
    setVideos((prev) => prev.filter((v) => v.id !== id));
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Media Library</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Upload videos with titles and descriptions.</p>
        </div>
        <div className="flex items-center gap-3">
          <AnimatePresence>
            {successMsg && (
              <motion.span
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5 text-green-600 dark:text-green-400 text-sm font-medium"
              >
                <CheckCircle2 size={16} /> Video uploaded!
              </motion.span>
            )}
          </AnimatePresence>
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold text-sm transition shadow-lg shadow-primary-500/20"
          >
            <UploadCloud size={17} /> Upload Video
          </button>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-32">
          <Loader2 size={32} className="text-primary-500 animate-spin" />
        </div>
      ) : videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
          <Film size={48} className="text-gray-200 dark:text-gray-700 mb-4" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No videos yet</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">Upload your first video to showcase your work.</p>
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold text-sm transition shadow-lg shadow-primary-500/20"
          >
            <UploadCloud size={16} /> Upload Video
          </button>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence>
            {videos.map((v) => (
              <VideoCard key={v.id} video={v} onDelete={handleDelete} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Upload Modal */}
      <AnimatePresence>
        {showUpload && (
          <UploadModal onClose={() => setShowUpload(false)} onSuccess={handleSuccess} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminMedia;
