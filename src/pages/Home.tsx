import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface HomeContent {
  heroTitle: string;
  heroSubtitle: string;
  aboutText: string;
}

const Home: React.FC = () => {
  const [content, setContent] = useState<HomeContent | null>(null);

  useEffect(() => {
    fetch('/api/content/home')
      .then(res => res.json())
      .then(data => setContent(data));
  }, []);

  if (!content) return <div className="h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center bg-[#1A1A1A] text-white overflow-hidden">
        <motion.div
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.4 }}
          transition={{ duration: 2, ease: 'easeOut' }}
          className="absolute inset-0 z-0"
        >
          <img
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=2070"
            alt="Manila House Interior"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        <div className="relative z-10 text-center max-w-4xl px-6">
          <motion.h1
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="text-5xl md:text-7xl font-serif tracking-[0.15em] mb-8 leading-tight"
          >
            {content.heroTitle}
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="text-lg md:text-xl tracking-[0.2em] font-light text-white/80 max-w-2xl mx-auto"
          >
            {content.heroSubtitle}
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.2 }}
            className="mt-12"
          >
            <Link
              to="/membership"
              className="inline-flex items-center space-x-4 px-10 py-5 bg-mh-green text-white tracking-[0.2em] text-sm font-bold hover:bg-mh-olive transition-all group"
            >
              <span>EXPLORE MEMBERSHIP</span>
              <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-32 px-6 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-sm tracking-[0.4em] text-mh-green font-bold mb-12 uppercase">ABOUT THE CLUB</h2>
            <p className="text-3xl md:text-4xl font-serif leading-relaxed text-mh-brown mb-12">
              {content.aboutText}
            </p>
            <div className="w-24 h-[1px] bg-mh-green mx-auto"></div>
          </motion.div>
        </div>
      </section>

      {/* Bento Grid Features */}
      <section className="py-20 px-6 bg-[#FDFCFB]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard
            title="DINING"
            subtitle="Bonifacio Main Dining"
            image="https://images.unsplash.com/photo-1550966842-2849a2202768?auto=format&fit=crop&q=80&w=1000"
            link="/membership"
          />
          <FeatureCard
            title="EVENTS"
            subtitle="Meetings & Private Events"
            image="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1000"
            link="/events"
          />
          <FeatureCard
            title="COMMUNITY"
            subtitle="Club Events & Culture"
            image="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=1000"
            link="/blog"
          />
        </div>
      </section>

      {/* Newsletter / CTA */}
      <section className="py-32 px-6 bg-mh-brown text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-4xl font-serif mb-8 text-white">STAY CONNECTED</h2>
          <p className="text-white/60 mb-12 tracking-widest text-sm">
            BE THE FIRST TO KNOW ABOUT OUR LATEST EVENTS AND OFFERS.
          </p>
          <form className="flex flex-col md:flex-row gap-4">
            <input
              type="email"
              placeholder="YOUR EMAIL ADDRESS"
              className="flex-1 bg-transparent border border-white/20 px-6 py-4 text-sm tracking-widest focus:border-mh-light-green outline-none transition-colors"
            />
            <button className="px-10 py-4 bg-white text-mh-brown text-sm font-bold tracking-widest hover:bg-mh-light-green hover:text-white transition-all">
              SUBSCRIBE
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

const FeatureCard: React.FC<{ title: string; subtitle: string; image: string; link: string }> = ({ title, subtitle, image, link }) => (
  <Link to={link} className="group relative h-[500px] overflow-hidden block">
    <div className="absolute inset-0 z-0">
      <img
        src={image}
        alt={title}
        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-500"></div>
    </div>
    <div className="absolute inset-0 z-10 p-12 flex flex-col justify-end text-white">
      <h3 className="text-sm tracking-[0.4em] font-bold mb-2 uppercase text-mh-light-green">{title}</h3>
      <p className="text-2xl font-serif tracking-widest">{subtitle}</p>
    </div>
  </Link>
);

export default Home;
