import React, { useState } from 'react';
import { collection, addDoc, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import { Database } from 'lucide-react';

const Setup = () => {
  const [status, setStatus] = useState('');

  const servicesList = [
    {
      title: 'Bridal Makeup Package',
      price: '$350',
      duration: '2.5 Hours',
      desc: 'The ultimate bridal glow for your special day. Includes trial session, false lashes, and touch-up kit.',
      features: ['Pre-wedding trial session', 'Premium skin prep', 'Airbrush or traditional application', 'Premium false lashes', 'Mini touch-up kit (lipstick, powder)'],
      badge: 'Most Popular'
    },
    {
      title: 'Party & Event Glam',
      price: '$150',
      duration: '1.5 Hours',
      desc: 'Stand out at your next event with a customized glam look tailored to your outfit and style.',
      features: ['Custom eye look (smokey, cut-crease, etc.)', 'Skin prep and hydration', 'Flawless base makeup', 'Standard false lashes'],
      badge: ''
    },
    {
      title: 'Editorial & Photoshoot',
      price: '$200',
      duration: '2 Hours',
      desc: 'High-definition, camera-ready makeup that looks flawless under professional studio lighting.',
      features: ['HD makeup application', 'Avant-garde or natural styles', 'Body makeup (if required)', 'On-set touch-ups (hourly rate applies)'],
      badge: ''
    },
    {
      title: '1-on-1 Makeup Lesson',
      price: '$250',
      duration: '3 Hours',
      desc: 'Master the art of makeup with a personalized lesson focused on techniques for your face shape.',
      features: ['Skin analysis', 'Everyday to evening transition', 'Product recommendations', 'Hands-on practice'],
      badge: ''
    }
  ];

  const portfolioItems = [
    { category: 'Bridal', src: '/images/hero_bg.png', createdAt: new Date().toISOString() },
    { category: 'Editorial', src: '/images/gallery_pic.png', createdAt: new Date().toISOString() },
    { category: 'Party', src: 'https://images.unsplash.com/photo-1596704017254-9b121068fb31?w=800&q=80', createdAt: new Date().toISOString() },
    { category: 'Bridal', src: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800&q=80', createdAt: new Date().toISOString() },
    { category: 'Editorial', src: 'https://images.unsplash.com/photo-1512496015851-a1c8b746816db?w=800&q=80', createdAt: new Date().toISOString() },
    { category: 'Party', src: 'https://images.unsplash.com/photo-1512413247960-0a259c7714fc?w=800&q=80', createdAt: new Date().toISOString() },
  ];

  const handleSeed = async () => {
    setStatus('Seeding data...');
    try {
      // Check if services exist
      const servSnap = await getDocs(collection(db, 'services'));
      if (servSnap.empty) {
        for (const service of servicesList) {
          await addDoc(collection(db, 'services'), service);
        }
      }

      // Check if gallery exists
      const galSnap = await getDocs(collection(db, 'gallery'));
      if (galSnap.empty) {
        for (const item of portfolioItems) {
          await addDoc(collection(db, 'gallery'), item);
        }
      }

      setStatus('Seeding complete! You can safely leave this page.');
    } catch (error) {
      console.error(error);
      setStatus('Error seeding data. See console.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-12 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-8 text-center shadow-lg">
      <Database className="w-16 h-16 text-primary-500 mx-auto mb-6" />
      <h2 className="text-2xl font-bold dark:text-white mb-4">Database Setup</h2>
      <p className="text-gray-600 dark:text-gray-400 mb-8">
        Click the button below to inject the initial placeholder data (Services and Gallery images) into your Firebase Database. This will only add data if the collections are currently empty.
      </p>
      <button
        onClick={handleSeed}
        className="px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl transition"
      >
        Seed Placeholder Data
      </button>
      {status && <p className="mt-6 font-bold text-lg dark:text-primary-400">{status}</p>}
    </div>
  );
};

export default Setup;
