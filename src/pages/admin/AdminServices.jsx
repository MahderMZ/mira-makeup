import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, doc, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const AdminServices = () => {
  const [services, setServices] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ title: '', price: '', duration: '', desc: '', badge: '', features: '' });

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'services'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sorting temporarily by title to keep static order
      setServices(data.sort((a,b) => a.title.localeCompare(b.title))); 
    });
    return () => unsubscribe();
  }, []);

  const handleOpenNew = () => {
    setEditingId(null);
    setFormData({ title: '', price: '', duration: '', desc: '', badge: '', features: '' });
    setIsOpen(true);
  };

  const handleEdit = (service) => {
    setEditingId(service.id);
    setFormData({
      title: service.title || '',
      price: service.price || '',
      duration: service.duration || '',
      desc: service.desc || '',
      badge: service.badge || '',
      features: service.features ? service.features.join('\n') : ''
    });
    setIsOpen(true);
  };

  const handleDelete = async (id) => {
    if(window.confirm('Delete this service?')) {
      await deleteDoc(doc(db, 'services', id));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      features: formData.features.split('\n').filter(f => f.trim() !== '')
    };

    if (editingId) {
      await updateDoc(doc(db, 'services', editingId), payload);
    } else {
      await addDoc(collection(db, 'services'), payload);
    }
    setIsOpen(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Manage Services</h2>
        <button onClick={handleOpenNew} className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-medium transition">
          <Plus size={20} /> Add Service
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map(service => (
          <div key={service.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm relative">
            {service.badge && <span className="absolute top-4 right-4 bg-primary-100 text-primary-700 text-xs font-bold px-2 py-1 rounded">{service.badge}</span>}
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{service.title}</h3>
            <p className="text-primary-600 font-bold mb-4">{service.price} &bull; {service.duration}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">{service.desc}</p>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(service)} className="flex-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 py-2 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition flex items-center justify-center gap-2">
                <Edit2 size={16} /> Edit
              </button>
              <button onClick={() => handleDelete(service.id)} className="w-10 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-lg flex items-center justify-center hover:bg-red-100 transition">
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Modal Editor */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 md:p-8 w-full max-w-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold dark:text-white">{editingId ? 'Edit Service' : 'Add New Service'}</h3>
              <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-full"><X size={24}/></button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium dark:text-gray-300 mb-1">Title</label>
                  <input required value={formData.title} onChange={e=>setFormData({...formData, title: e.target.value})} className="w-full p-3 rounded-xl border dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium dark:text-gray-300 mb-1">Badge (Optional)</label>
                  <input value={formData.badge} onChange={e=>setFormData({...formData, badge: e.target.value})} placeholder="e.g. Most Popular" className="w-full p-3 rounded-xl border dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium dark:text-gray-300 mb-1">Price</label>
                  <input required value={formData.price} onChange={e=>setFormData({...formData, price: e.target.value})} className="w-full p-3 rounded-xl border dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium dark:text-gray-300 mb-1">Duration</label>
                  <input required value={formData.duration} onChange={e=>setFormData({...formData, duration: e.target.value})} className="w-full p-3 rounded-xl border dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium dark:text-gray-300 mb-1">Description</label>
                <textarea required value={formData.desc} onChange={e=>setFormData({...formData, desc: e.target.value})} rows="2" className="w-full p-3 rounded-xl border dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium dark:text-gray-300 mb-1">Features (One per line)</label>
                <textarea required value={formData.features} onChange={e=>setFormData({...formData, features: e.target.value})} rows="5" placeholder="Feature 1&#10;Feature 2" className="w-full p-3 rounded-xl border dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
              </div>
              <div className="flex gap-4 pt-4">
                <button type="submit" className="flex-1 bg-primary-600 text-white font-bold py-3 rounded-xl hover:bg-primary-700">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminServices;
