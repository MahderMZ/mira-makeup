import React, { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../firebase';
import {
  Calendar, Image as ImageIcon, Settings, LogOut,
  LayoutDashboard, Menu, X, Star, Briefcase, Video,
} from 'lucide-react';

const AdminLayout = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        navigate('/admin-login');
      } else {
        setUser(currentUser);
      }
      setLoading(false);
    });
    return () => unsub();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (err) {
      console.error(err);
    }
  };

  const navLinks = [
    { name: 'Bookings', path: '/admin/bookings', icon: <Calendar size={20} /> },
    { name: 'Services',  path: '/admin/services',  icon: <Briefcase size={20} /> },
    { name: 'Gallery',   path: '/admin/gallery',   icon: <ImageIcon size={20} /> },
    { name: 'Media',     path: '/admin/media',     icon: <Video size={20} /> },
    { name: 'Reviews',   path: '/admin/reviews',   icon: <Star size={20} /> },
    { name: 'Settings',  path: '/admin/settings',  icon: <Settings size={20} /> },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center dark:bg-gray-900 dark:text-white">
        Loading Admin…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col md:flex-row">
      {/* Mobile header */}
      <div className="md:hidden bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <LayoutDashboard size={22} className="text-primary-600" /> Admin Panel
        </h1>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500">
          {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <div
        className={`
          fixed md:static inset-y-0 left-0 z-40 bg-white dark:bg-gray-900 w-64
          border-r border-gray-200 dark:border-gray-800
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <div className="p-6 hidden md:block">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <LayoutDashboard size={24} className="text-primary-600" /> Control Panel
          </h1>
        </div>

        <nav className="mt-4 md:mt-0 flex flex-col h-[calc(100vh-80px)] md:h-[calc(100vh-88px)]">
          <div className="space-y-1 px-4 flex-grow overflow-y-auto">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-sm font-medium ${
                  location.pathname === link.path
                    ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                {link.icon} {link.name}
              </Link>
            ))}
          </div>

          <div className="p-4 border-t border-gray-200 dark:border-gray-800 shrink-0">
            <p className="px-4 text-xs text-gray-400 truncate mb-2">{user?.email}</p>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors w-full text-sm font-medium"
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-950 p-6 md:p-8">
        <Outlet />
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminLayout;
