import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../../firebase';
import { UploadCloud, Trash2 } from 'lucide-react';

const AdminGallery = () => {
  const [images, setImages] = useState([]);
  const [file, setFile] = useState(null);
  const [category, setCategory] = useState('Bridal');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'gallery'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setImages(data);
    });
    return () => unsubscribe();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    try {
      const fileRef = ref(storage, `gallery/${Date.now()}_${file.name}`);
      await uploadBytes(fileRef, file);
      const url = await getDownloadURL(fileRef);

      await addDoc(collection(db, 'gallery'), {
        src: url,
        category,
        filePath: fileRef.fullPath, // Keep path to delete later
        createdAt: new Date().toISOString()
      });
      
      setFile(null);
      document.getElementById('file-input').value = "";
    } catch (error) {
      console.error("Error uploading:", error);
      alert('Failed to upload image. Make sure Storage rules allow writes.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id, filePath) => {
    if (window.confirm("Are you sure you want to delete this image?")) {
      try {
        if(filePath) {
          await deleteObject(ref(storage, filePath));
        }
        await deleteDoc(doc(db, 'gallery', id));
      } catch (error) {
        console.error("Error deleting:", error);
      }
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Manage Gallery</h2>

      {/* Upload Box */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-8 mb-12 shadow-sm">
        <h3 className="text-xl font-bold dark:text-white mb-4">Upload New Image</h3>
        <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium dark:text-gray-300 mb-2">Select Image/Video</label>
            <input 
              id="file-input"
              type="file" 
              accept="image/*,video/*"
              required
              onChange={(e) => setFile(e.target.files[0])}
              className="block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-primary-900/30 dark:file:text-primary-400 cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-sm font-medium dark:text-gray-300 mb-2">Category</label>
            <select 
              value={category} 
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 dark:text-white"
            >
              <option>Bridal</option>
              <option>Party</option>
              <option>Editorial</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <button 
              type="submit" 
              disabled={uploading || !file}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:bg-primary-400"
            >
              {uploading ? 'Uploading...' : <><UploadCloud size={20}/> Upload to Gallery</>}
            </button>
          </div>
        </form>
      </div>

      {/* Grid */}
      <h3 className="text-xl font-bold dark:text-white mb-6">Current Portfolio</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {images.map(img => (
          <div key={img.id} className="relative group rounded-2xl overflow-hidden aspect-square bg-gray-100 dark:bg-gray-800">
            <img src={img.src} alt={img.category} className="w-full h-full object-cover" />
            <div className="absolute top-2 left-2 bg-black/60 text-white text-xs font-bold px-2 py-1 rounded">
              {img.category}
            </div>
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button onClick={() => handleDelete(img.id, img.filePath)} className="bg-red-500 text-white p-3 rounded-full hover:bg-red-600 transition transform hover:scale-110 shadow-lg">
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
        {images.length === 0 && <p className="text-gray-500 col-span-full">No images found. Upload some above!</p>}
      </div>
    </div>
  );
};

export default AdminGallery;
