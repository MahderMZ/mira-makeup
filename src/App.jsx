import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';

// Public pages
const Home       = lazy(() => import('./pages/Home'));
const About      = lazy(() => import('./pages/About'));
const Services   = lazy(() => import('./pages/Services'));
const Gallery    = lazy(() => import('./pages/Gallery'));
const Booking    = lazy(() => import('./pages/Booking'));
const Contact    = lazy(() => import('./pages/Contact'));
const UserLogin  = lazy(() => import('./pages/UserLogin'));
const MyBookings = lazy(() => import('./pages/MyBookings'));

// Admin pages
import AdminLogin from './pages/AdminLogin';
import AdminLayout from './layouts/AdminLayout';
const AdminBookings = lazy(() => import('./pages/admin/AdminBookings'));
const AdminServices = lazy(() => import('./pages/admin/AdminServices'));
const AdminGallery  = lazy(() => import('./pages/admin/AdminGallery'));
const AdminMedia    = lazy(() => import('./pages/admin/AdminMedia'));
const AdminReviews  = lazy(() => import('./pages/admin/AdminReviews'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const Setup         = lazy(() => import('./pages/admin/Setup'));

const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen bg-white dark:bg-gray-900">
    <div className="w-14 h-14 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
  </div>
);

function App() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((v) => !v);

  return (
    <Router>
      <div className="min-h-screen flex flex-col font-sans bg-white dark:bg-gray-900 transition-colors duration-300">
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            {/* ── Admin routes (no Navbar/Footer) ── */}
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="services" element={<AdminServices />} />
              <Route path="gallery"  element={<AdminGallery />} />
              <Route path="media"    element={<AdminMedia />} />
              <Route path="reviews"  element={<AdminReviews />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="setup"    element={<Setup />} />
            </Route>

            {/* ── Public routes (with Navbar/Footer) ── */}
            <Route
              path="*"
              element={
                <>
                  <Navbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
                  <main className="flex-grow">
                    <Routes>
                      <Route path="/"           element={<Home />} />
                      <Route path="/about"      element={<About />} />
                      <Route path="/services"   element={<Services />} />
                      <Route path="/gallery"    element={<Gallery />} />
                      <Route path="/booking"    element={<Booking />} />
                      <Route path="/contact"    element={<Contact />} />
                      <Route path="/login"      element={<UserLogin />} />
                      <Route path="/my-bookings" element={<MyBookings />} />
                    </Routes>
                  </main>
                  <Footer />
                </>
              }
            />
          </Routes>
        </Suspense>
        <Chatbot />
      </div>
    </Router>
  );
}

export default App;
