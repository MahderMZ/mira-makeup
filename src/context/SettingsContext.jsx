import React, { createContext, useContext, useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

const SettingsContext = createContext();

export const useSettings = () => useContext(SettingsContext);

export const defaultSettings = {
  // Media
  heroImage: '/images/hero_bg.png',
  founderImage: '/images/founder_pic.png',

  // Contact
  phone: '+1 (555) 123-4567',
  email: 'hello@miramakeup.com',
  address: '123 Beauty Lane, Glamour City, NY 10001',

  // Social
  instagram: '#',
  facebook: '#',
  twitter: '#',

  // Hero section
  heroTitle: 'Enhancing Your Beauty,\nOne Brush at a Time',
  heroSubtitle: 'Luxury bridal, party, and editorial makeup services tailored to your unique features.',

  // About section (home page)
  aboutTitle: 'Passion for beauty, dedication to perfection.',
  aboutBody1: 'Founded by Mira, a certified professional makeup artist with over 10 years of experience in the beauty industry. Mira Makeup Studio was born out of a desire to make high-end, editorial-quality makeup accessible for everyone\'s special moments.',
  aboutBody2: 'We believe that makeup should enhance your natural beauty, not hide it. Our studio uses only premium, skin-friendly products to ensure a flawless, radiant finish that lasts all day and looks stunning in photographs.',

  // About page
  aboutPageTitle: 'Enhancing your natural glow.',
  aboutPageBio1: '"I started my journey over a decade ago with a simple belief: everyone deserves to look and feel their absolute best on their special days. Makeup isn\'t about masking who you are; it\'s about celebrating and highlighting the features that make you unique."',
  aboutPageBio2: 'After training in bridal and editorial artistry across global fashion capitals, I established Mira Makeup Studio. We bring a touch of high-end, editorial glamour to everything from intimate weddings to grand celebrations. Our team uses premium, skin-friendly products to ensure that your look is not only stunning but long-lasting and comfortable.',

  // Section visibility toggles
  showServicesSection: true,
  showAboutSection: true,
  showReviewsSection: true,
  showReviewForm: true,

  // Service cards (4 cards)
  service1Enabled: true,
  service1Title: 'Bridal Makeup',
  service1Desc: 'Flawless, long-lasting makeup for your special day. Look stunning from morning to midnight.',

  service2Enabled: true,
  service2Title: 'Party Makeup',
  service2Desc: 'Glamorous looks tailored for parties, proms, and special events. Stand out in every crowd.',

  service3Enabled: true,
  service3Title: 'Makeup Classes',
  service3Desc: 'Learn professional techniques, from everyday basics to advanced glam, with 1-on-1 sessions.',

  service4Enabled: true,
  service4Title: 'Skincare Consultation',
  service4Desc: 'Personalized skincare routines to prep your face for flawless makeup application.',
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Use getDoc (one-time fetch) so unauthenticated users don't hit
    // permission-denied on a persistent onSnapshot listener.
    let cancelled = false;
    const fetchSettings = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'site_settings', 'global'));
        if (!cancelled && docSnap.exists()) {
          setSettings((prev) => ({ ...prev, ...docSnap.data() }));
        }
      } catch (err) {
        // Rules may block public reads — silently fall back to defaults
        console.warn('Settings fetch failed, using defaults:', err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchSettings();
    return () => { cancelled = true; };
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
};
