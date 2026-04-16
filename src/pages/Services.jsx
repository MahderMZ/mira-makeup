import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Sparkles, Check, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { GoogleGenerativeAI } from "@google/generative-ai";

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const Services = () => {
  const [showAI, setShowAI] = useState(false);
  const [aiResult, setAiResult] = useState('');
  const [userVibe, setUserVibe] = useState('');
  const [servicesList, setServicesList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'services'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setServicesList(data.sort((a,b) => a.title.localeCompare(b.title)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const generateAIPick = async () => {
    if (!userVibe.trim()) {
       alert("Please describe your event first!");
       return;
    }
    setShowAI(true);
    setAiResult('Analyzing your vibe with Gemini AI...');
    
    if (!import.meta.env.VITE_GEMINI_API_KEY) {
      setTimeout(() => {
        setAiResult("API Key missing. Please configure VITE_GEMINI_API_KEY in your .env file.");
      }, 1000);
      return;
    }

    try {
      const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      const prompt = `You are a luxury makeup artist assistant. The user says: "${userVibe}". We exclusively offer: ${servicesList.map(s => s.title).join(', ')}. Select the absolute best fit. Give a short, exciting 2-sentence recommendation explicitly naming the chosen service.`;
      
      const result = await model.generateContent(prompt);
      const response = await result.response;
      setAiResult(response.text());
    } catch (error) {
      console.error(error);
      setAiResult("AI recommendation failed. Check console for details.");
    }
  };

  const resetAI = () => {
    setShowAI(false);
    setAiResult('');
    setUserVibe('');
  };

  return (
    <>
      <Helmet>
        <title>Services | Mira Makeup Studio</title>
        <meta name="description" content="Explore our premium makeup services, from bridal and party glam to personalized makeup classes." />
      </Helmet>
      <div className="pt-24 pb-20 bg-white dark:bg-gray-900 min-h-screen">
        <div className="container mx-auto px-6 md:px-12">
        <motion.div 
          initial="hidden" animate="visible" variants={fadeInUp}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 dark:text-white mb-6">Our Services & Pricing</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Choose from our range of premium beauty services. We use high-quality, luxury products to ensure you look flawless.
          </p>
        </motion.div>

        {/* AI Suggestion feature */}
        <motion.div 
          initial="hidden" animate="visible" variants={fadeInUp}
          className="max-w-2xl mx-auto mb-16 bg-primary-50 dark:bg-primary-900/20 p-8 rounded-3xl border border-primary-100 dark:border-primary-800 text-center"
        >
          <Sparkles className="w-10 h-10 text-primary-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Not sure what you need?</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Let our AI assistant recommend a style for your upcoming event.</p>
          
          {!showAI ? (
            <div className="max-w-md mx-auto">
              <input 
                type="text" 
                value={userVibe}
                onChange={(e) => setUserVibe(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && generateAIPick()}
                placeholder="E.g., I'm attending a summer wedding" 
                className="w-full px-4 py-3 mb-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button onClick={generateAIPick} className="px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-full font-medium hover:scale-105 transition-transform w-full">
                Get AI Recommendation
              </button>
            </div>
          ) : (
            <div className="max-w-md mx-auto">
              <div className={`p-4 bg-white dark:bg-gray-800 rounded-2xl shadow-sm text-primary-600 dark:text-primary-400 font-medium mb-4 ${aiResult === 'Analyzing your vibe...' ? 'animate-pulse' : ''}`}>
                {aiResult}
              </div>
              {aiResult !== 'Analyzing your vibe...' && (
                <button onClick={resetAI} className="text-sm text-gray-500 hover:text-primary-500 underline transition-colors">
                  Ask again
                </button>
              )}
            </div>
          )}
        </motion.div>

        {loading ? (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400">Loading services...</div>
        ) : servicesList.length === 0 ? (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400">No services available.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            {servicesList.map((service, idx) => (
              <motion.div 
                key={service.id}
                initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={{
                  hidden: { opacity: 0, y: 50 },
                  visible: { opacity: 1, y: 0, transition: { delay: idx * 0.1, duration: 0.5 } }
                }}
                className="relative p-8 rounded-3xl bg-gray-50 dark:bg-gray-800/50 hover:shadow-xl transition-shadow border border-gray-100 dark:border-gray-800 flex flex-col h-full"
              >
                {service.badge && (
                  <div className="absolute top-0 right-8 -translate-y-1/2 bg-primary-500 text-white px-4 py-1 rounded-full text-sm font-bold shadow-md">
                    {service.badge}
                  </div>
                )}
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{service.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6 h-12">{service.desc}</p>
                
                <div className="flex items-center gap-6 mb-8 pb-8 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center text-gray-900 dark:text-white font-bold text-3xl">
                    {service.price}
                  </div>
                  <div className="flex items-center text-gray-500 dark:text-gray-400">
                    <Clock size={18} className="mr-2" /> {service.duration}
                  </div>
                </div>

                <ul className="space-y-4 mb-8 flex-grow">
                  {service.features && service.features.map((feature, i) => (
                    <li key={i} className="flex items-start text-gray-700 dark:text-gray-300">
                      <Check size={20} className="text-primary-500 mr-3 shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link to="/booking" className="w-full py-4 text-center border-2 border-primary-600 text-primary-600 dark:border-primary-500 dark:text-primary-500 rounded-full font-bold hover:bg-primary-600 hover:text-white dark:hover:bg-primary-500 dark:hover:text-white transition-colors mt-auto">
                  Book This Service
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
    </>
  );
};

export default Services;
