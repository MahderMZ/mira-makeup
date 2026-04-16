import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Heart, Sparkles, Star } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

const About = () => {
  const { settings } = useSettings();
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 1000], [0, 200]);
  const y2 = useTransform(scrollY, [0, 1000], [0, -200]);

  return (
    <>
      <Helmet>
        <title>About Us | Mira Makeup Studio</title>
        <meta
          name="description"
          content="Learn about Mira Makeup Studio, our founder's story, and our passion for enhancing your natural beauty."
        />
      </Helmet>

      <div className="pt-24 bg-white dark:bg-gray-900 min-h-screen overflow-hidden">
        {/* Parallax Hero */}
        <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
          <motion.div
            style={{
              y: y1,
              backgroundImage:
                'url("https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=2069&auto=format&fit=crop")',
              backgroundPosition: 'center',
              backgroundSize: 'cover',
            }}
            className="absolute inset-0"
          >
            <div className="absolute inset-0 bg-black/55 dark:bg-black/70" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="relative z-10 text-center px-4"
          >
            <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-6">Our Story</h1>
            <p className="text-xl text-gray-200 max-w-2xl mx-auto font-light">
              Where luxury meets passion. Discover the journey behind Mira Makeup Studio.
            </p>
          </motion.div>
        </section>

        {/* Founder Story */}
        <section className="py-24 container mx-auto px-6 md:px-12">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            {/* Image */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="lg:w-1/2 relative"
            >
              <div className="absolute -inset-4 bg-primary-100 dark:bg-primary-900/30 rounded-[3rem] transform -rotate-3 z-0" />
              <img
                src={settings.founderImage}
                alt="Mira, the founder"
                className="relative z-10 rounded-[2.5rem] shadow-2xl w-full object-cover aspect-[4/5]"
                onError={(e) => {
                  e.target.src =
                    'https://images.unsplash.com/photo-1595959183082-7b570b7e08e2?q=80&w=1936&auto=format&fit=crop';
                }}
              />
              {/* Floating badge */}
              <motion.div
                style={{ y: y2 }}
                className="absolute -right-8 top-1/4 bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-xl z-20 hidden md:flex items-center gap-3 border border-gray-100 dark:border-gray-700"
              >
                <div className="bg-primary-100 dark:bg-primary-900/50 p-2 rounded-full text-primary-600 dark:text-primary-400">
                  <Star size={20} />
                </div>
                <div>
                  <p className="font-bold text-gray-900 dark:text-white">10+ Years</p>
                  <p className="text-xs text-gray-500">Experience</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Text */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="lg:w-1/2 space-y-6"
            >
              <h4 className="text-primary-600 dark:text-primary-400 font-semibold tracking-wider uppercase text-sm">
                Meet Mira
              </h4>
              <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 dark:text-white leading-tight">
                {settings.aboutPageTitle}
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                {settings.aboutPageBio1}
              </p>
              <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                {settings.aboutPageBio2}
              </p>

              <div className="grid grid-cols-2 gap-6 pt-6">
                <div className="flex items-center gap-3">
                  <Heart className="text-primary-500 shrink-0" />
                  <span className="font-medium text-gray-700 dark:text-gray-300">Cruelty-Free Products</span>
                </div>
                <div className="flex items-center gap-3">
                  <Sparkles className="text-primary-500 shrink-0" />
                  <span className="font-medium text-gray-700 dark:text-gray-300">Luxury Experience</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </>
  );
};

export default About;
