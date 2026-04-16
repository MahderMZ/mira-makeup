import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Sparkles, Calendar, Heart, Star, ChevronRight, CheckCircle2 } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import ReviewForm from '../components/ReviewForm';

const fadeInUp = {
  hidden: { opacity: 0, y: 60 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: 'easeOut' } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
};

const SERVICE_ICONS = [
  <Heart size={32} className="text-primary-500" />,
  <Sparkles size={32} className="text-primary-500" />,
  <Star size={32} className="text-primary-500" />,
  <CheckCircle2 size={32} className="text-primary-500" />,
];

const Home = () => {
  const { settings } = useSettings();
  const [reviewsList, setReviewsList] = React.useState([]);

  React.useEffect(() => {
    // Simple collection fetch — no composite index needed.
    // Filter approved + sort + limit client-side.
    getDocs(collection(db, 'reviews'))
      .then((snap) => {
        const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const approved = all
          .filter((r) => r.approved !== false)
          .sort((a, b) => {
            // createdAt may be a Firestore Timestamp or an ISO string
            const ta = a.createdAt?.toDate?.() ?? new Date(a.createdAt ?? 0);
            const tb = b.createdAt?.toDate?.() ?? new Date(b.createdAt ?? 0);
            return tb - ta;
          })
          .slice(0, 6);
        setReviewsList(approved);
      })
      .catch((err) => console.warn('Reviews fetch failed:', err.message));
  }, []);

  // Build service cards from settings
  const serviceCards = [1, 2, 3, 4]
    .filter((n) => settings[`service${n}Enabled`] !== false)
    .map((n) => ({
      id: n,
      title: settings[`service${n}Title`],
      desc: settings[`service${n}Desc`],
      icon: SERVICE_ICONS[n - 1],
    }));

  // Hero title supports newline character
  const heroLines = (settings.heroTitle || '').split('\n');

  return (
    <>
      <Helmet>
        <title>Mira Makeup Studio | Luxury Bridal &amp; Party Makeup</title>
        <meta
          name="description"
          content="Enhancing your beauty, one brush at a time. Luxury bridal, party, and editorial makeup services."
        />
      </Helmet>

      <div className="overflow-hidden">
        {/* ── Hero ── */}
        <section className="relative h-screen flex items-center justify-center">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${settings.heroImage})` }}
          >
            <div className="absolute inset-0 bg-black/45 dark:bg-black/65" />
            <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent dark:from-gray-900" />
          </div>

          <motion.div
            className="relative z-10 text-center px-4 max-w-4xl mx-auto"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.h1
              variants={fadeInUp}
              className="text-5xl md:text-7xl font-display font-bold text-white mb-6 leading-tight"
            >
              {heroLines.map((line, i) => (
                <React.Fragment key={i}>
                  {i === 0 ? line : <><br /><span className="text-primary-400">{line}</span></>}
                </React.Fragment>
              ))}
            </motion.h1>
            <motion.p
              variants={fadeInUp}
              className="text-lg md:text-2xl text-gray-100 mb-10 font-light"
            >
              {settings.heroSubtitle}
            </motion.p>
            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row justify-center gap-4">
              <Link
                to="/booking"
                className="px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-full font-medium text-lg transition-transform transform hover:scale-105 shadow-xl shadow-primary-500/30 flex items-center justify-center gap-2"
              >
                Book Appointment <Calendar size={20} />
              </Link>
              <Link
                to="/gallery"
                className="px-8 py-4 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white rounded-full font-medium text-lg transition-transform transform hover:scale-105 border border-white/40"
              >
                View Portfolio
              </Link>
            </motion.div>
          </motion.div>
        </section>

        {/* ── Services ── */}
        {settings.showServicesSection !== false && serviceCards.length > 0 && (
          <section className="py-24 bg-white dark:bg-gray-900 relative z-20">
            <div className="container mx-auto px-6 md:px-12">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={fadeInUp}
                className="text-center mb-16"
              >
                <h2 className="text-4xl font-display font-bold text-gray-900 dark:text-white mb-4">
                  Our Premium Services
                </h2>
                <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto text-lg">
                  A range of luxury beauty services designed to make you look and feel your absolute best.
                </p>
              </motion.div>

              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                variants={staggerContainer}
              >
                {serviceCards.map((service) => (
                  <motion.div
                    key={service.id}
                    variants={fadeInUp}
                    className="group p-8 rounded-3xl bg-gray-50 dark:bg-gray-800/50 hover:bg-white dark:hover:bg-gray-800 transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-2 border border-gray-100 dark:border-gray-800"
                  >
                    <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                      {service.icon}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{service.title}</h3>
                    <p className="text-gray-500 dark:text-gray-400 leading-relaxed mb-6">{service.desc}</p>
                    <Link
                      to="/services"
                      className="text-primary-600 dark:text-primary-400 font-semibold flex items-center gap-1 group-hover:gap-2 transition-all"
                    >
                      Learn more <ChevronRight size={16} />
                    </Link>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </section>
        )}

        {/* ── About ── */}
        {settings.showAboutSection !== false && (
          <section className="py-24 bg-primary-50 dark:bg-gray-950 relative overflow-hidden">
            <div className="container mx-auto px-6 md:px-12">
              <div className="flex flex-col lg:flex-row items-center gap-16">
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.3 }}
                  variants={fadeInUp}
                  className="lg:w-1/2 relative"
                >
                  <div className="absolute inset-0 bg-primary-400 rounded-3xl transform translate-x-4 translate-y-4 opacity-20" />
                  <img
                    src={settings.founderImage}
                    alt="Founder"
                    className="relative z-10 rounded-3xl shadow-2xl w-full object-cover aspect-[4/5]"
                  />
                  <div className="absolute -bottom-8 -left-8 glass p-6 rounded-2xl z-20 shadow-xl max-w-xs hidden md:block">
                    <div className="flex items-center gap-1 mb-2">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} size={14} className="text-amber-400" fill="currentColor" />
                      ))}
                    </div>
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                      "Mira has a magical touch. She transformed my confidence."
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.3 }}
                  variants={staggerContainer}
                  className="lg:w-1/2 space-y-6"
                >
                  <motion.h4
                    variants={fadeInUp}
                    className="text-primary-600 dark:text-primary-400 font-semibold tracking-wider uppercase text-sm"
                  >
                    About The Studio
                  </motion.h4>
                  <motion.h2
                    variants={fadeInUp}
                    className="text-4xl md:text-5xl font-display font-bold text-gray-900 dark:text-white leading-tight"
                  >
                    {settings.aboutTitle}
                  </motion.h2>
                  <motion.p variants={fadeInUp} className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                    {settings.aboutBody1}
                  </motion.p>
                  <motion.p variants={fadeInUp} className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                    {settings.aboutBody2}
                  </motion.p>
                  <motion.div variants={fadeInUp} className="pt-6">
                    <Link
                      to="/about"
                      className="px-8 py-4 border-2 border-primary-600 text-primary-600 dark:border-primary-500 dark:text-primary-500 rounded-full font-medium text-lg hover:bg-primary-600 hover:text-white dark:hover:bg-primary-500 dark:hover:text-white transition-colors inline-block"
                    >
                      Read Full Story
                    </Link>
                  </motion.div>
                </motion.div>
              </div>
            </div>
          </section>
        )}

        {/* ── Reviews ── */}
        {settings.showReviewsSection !== false && (
          <section className="py-24 bg-white dark:bg-gray-900">
            <div className="container mx-auto px-6 md:px-12">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                className="text-center mb-16"
              >
                <span className="inline-block px-4 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-xs font-semibold tracking-widest uppercase rounded-full mb-4">
                  Client Feedback
                </span>
                <h2 className="text-4xl font-display font-bold text-gray-900 dark:text-white mb-4">
                  What Our Clients Say
                </h2>
                <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto text-lg">
                  Real experiences from real clients — unfiltered and straight from the heart.
                </p>
              </motion.div>

              {reviewsList.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
                  {reviewsList.map((review, idx) => (
                    <motion.div
                      key={review.id}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true }}
                      variants={{
                        hidden: { opacity: 0, y: 50 },
                        visible: { opacity: 1, y: 0, transition: { delay: idx * 0.1, duration: 0.6 } },
                      }}
                      className="p-8 rounded-3xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 flex flex-col gap-4"
                    >
                      {/* Stars */}
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            size={18}
                            className={s <= review.rating ? 'text-amber-400' : 'text-gray-200 dark:text-gray-700'}
                            fill={s <= review.rating ? 'currentColor' : 'none'}
                            strokeWidth={1.5}
                          />
                        ))}
                      </div>

                      <p className="text-gray-700 dark:text-gray-300 italic leading-relaxed flex-1">
                        "{review.content}"
                      </p>

                      <div className="flex items-center gap-3 pt-2 border-t border-gray-100 dark:border-gray-700/50">
                        <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/40 rounded-full flex items-center justify-center text-primary-700 dark:text-primary-300 font-bold text-base shrink-0">
                          {review.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white text-sm">{review.name}</p>
                          <p className="text-xs text-primary-500 dark:text-primary-400">Verified Client</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 mb-16">
                  <p className="text-gray-400 dark:text-gray-600 text-lg">
                    Be the first to share your experience!
                  </p>
                </div>
              )}

              {/* Review Form */}
              {settings.showReviewForm !== false && (
                <div className="max-w-xl mx-auto">
                  <ReviewForm />
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </>
  );
};

export default Home;
